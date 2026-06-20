import os
import numpy as np
import pandas as pd
from sklearn.model_selection import train_test_split
from sklearn.compose import ColumnTransformer
from sklearn.preprocessing import OneHotEncoder, StandardScaler
from sklearn.ensemble import RandomForestRegressor
from sklearn.pipeline import Pipeline
import joblib

def generate_car_data(num_samples=5000):
    np.random.seed(42)
    
    # Brands and their base price range in Lakhs (INR)
    brand_bases = {
        'Maruti Suzuki': (5.0, 12.0),
        'Hyundai': (6.0, 20.0),
        'Tata': (6.0, 25.0),
        'Mahindra': (10.0, 30.0),
        'Honda': (8.0, 22.0),
        'Toyota': (12.0, 48.0),
        'Ford': (8.0, 28.0),
        'Kia': (10.0, 26.0),
        'Renault': (4.0, 11.0),
        'Skoda': (12.0, 32.0),
        'BMW': (45.0, 95.0),
        'Mercedes-Benz': (50.0, 99.0),
        'Audi': (48.0, 92.0)
    }
    
    brands = list(brand_bases.keys())
    
    # Sample lists
    fuel_types = ['Petrol', 'Diesel', 'CNG', 'Electric']
    transmissions = ['Manual', 'Automatic']
    owner_types = ['First', 'Second', 'Third']
    
    data = []
    
    for i in range(num_samples):
        brand = np.random.choice(brands)
        min_base, max_base = brand_bases[brand]
        
        # Original price of the model when new
        original_price = np.random.uniform(min_base, max_base)
        
        # Year of manufacture
        year = int(np.random.choice(range(2012, 2026), p=[0.03, 0.04, 0.05, 0.06, 0.07, 0.08, 0.08, 0.09, 0.10, 0.11, 0.11, 0.10, 0.05, 0.03]))
        age = 2026 - year
        
        # Fuel Type constraints
        if brand in ['BMW', 'Mercedes-Benz', 'Audi']:
            fuel_type = np.random.choice(['Petrol', 'Diesel', 'Electric'], p=[0.45, 0.50, 0.05])
        elif brand == 'Mahindra':
            fuel_type = np.random.choice(['Petrol', 'Diesel'], p=[0.20, 0.80])
        else:
            fuel_type = np.random.choice(fuel_types, p=[0.55, 0.30, 0.10, 0.05])
            
        # Transmission constraints (luxury brands are mostly automatic)
        if brand in ['BMW', 'Mercedes-Benz', 'Audi']:
            transmission = 'Automatic'
        else:
            transmission = np.random.choice(transmissions, p=[0.60, 0.40])
            
        # Owner Type
        if age <= 2:
            owner_type = np.random.choice(['First', 'Second'], p=[0.90, 0.10])
        elif age <= 5:
            owner_type = np.random.choice(owner_types, p=[0.60, 0.35, 0.05])
        else:
            owner_type = np.random.choice(owner_types, p=[0.30, 0.50, 0.20])
            
        # Mileage (km)
        avg_annual_run = np.random.uniform(8000, 16000)
        mileage = age * avg_annual_run + np.random.normal(0, 5000)
        mileage = max(1500, int(mileage))
        if fuel_type == 'Electric':
            # Electric cars usually run slightly less
            mileage = int(mileage * 0.7)
            
        # Engine CC
        if brand in ['BMW', 'Mercedes-Benz', 'Audi']:
            engine = np.random.choice([1995, 2993, 2998, 3996])
        elif brand in ['Mahindra', 'Toyota']:
            engine = np.random.choice([1497, 1997, 2179, 2393, 2755])
        else:
            engine = np.random.choice([796, 998, 1197, 1497, 1598])
            
        # Power (bhp) - correlated with engine
        base_power = engine * 0.065
        power = int(base_power + np.random.normal(0, 10))
        power = max(40, power)
        
        # Seats
        if brand == 'Mahindra':
            seats = np.random.choice([5, 7], p=[0.30, 0.70])
        elif brand == 'Toyota':
            seats = np.random.choice([5, 7], p=[0.50, 0.50])
        else:
            seats = np.random.choice([5, 7], p=[0.95, 0.05])
            
        # Calculate Selling Price (resale value)
        # 1. Base depreciation by age (exponential decay)
        dep_rate = 0.11
        if brand in ['Toyota', 'Maruti Suzuki']:
            dep_rate = 0.08  # Toyota and Maruti hold value extremely well in India
        elif brand in ['BMW', 'Mercedes-Benz', 'Audi']:
            dep_rate = 0.15  # Luxury cars depreciate faster
            
        age_factor = np.exp(-dep_rate * age)
        
        # 2. Mileage factor (negative impact)
        mileage_factor = np.exp(-0.015 * (mileage / 10000.0))
        
        # 3. Owner factor
        owner_factor = 1.0
        if owner_type == 'Second':
            owner_factor = 0.82
        elif owner_type == 'Third':
            owner_factor = 0.68
            
        # 4. Transmission & Fuel adjustments
        trans_factor = 1.05 if transmission == 'Automatic' else 1.0
        fuel_factor = 1.0
        if fuel_type == 'Diesel' and brand in ['Mahindra', 'Toyota']:
            fuel_factor = 1.05  # Diesel SUV demand is high
        elif fuel_type == 'Electric':
            fuel_factor = 0.90  # Battery anxiety slightly lowers resale value for older models
        elif fuel_type == 'CNG':
            fuel_factor = 0.95
            
        # Calc selling price
        selling_price = original_price * age_factor * mileage_factor * owner_factor * trans_factor * fuel_factor
        
        # Add small random noise
        selling_price *= np.random.normal(1.0, 0.04)
        
        # Minimum selling price limit (scrap value / absolute floor price)
        min_floor = max(0.4, original_price * 0.08)
        selling_price = max(min_floor, selling_price)
        
        # Format decimal places
        original_price = round(original_price, 2)
        selling_price = round(selling_price, 2)
        
        data.append({
            'Brand': brand,
            'Year': year,
            'Mileage': mileage,
            'Fuel_Type': fuel_type,
            'Transmission': transmission,
            'Owner_Type': owner_type,
            'Engine': engine,
            'Power': power,
            'Seats': seats,
            'Original_Price': original_price,
            'Selling_Price': selling_price
        })
        
    df = pd.DataFrame(data)
    return df

def train_model(df, save_dir):
    print("Training price prediction model...")
    # Features and Target
    X = df.drop(columns=['Original_Price', 'Selling_Price'])
    y = df['Selling_Price']
    
    # Split
    X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.2, random_state=42)
    
    # Preprocessor
    categorical_features = ['Brand', 'Fuel_Type', 'Transmission', 'Owner_Type']
    numeric_features = ['Year', 'Mileage', 'Engine', 'Power', 'Seats']
    
    preprocessor = ColumnTransformer(
        transformers=[
            ('num', StandardScaler(), numeric_features),
            ('cat', OneHotEncoder(handle_unknown='ignore'), categorical_features)
        ])
    
    # Pipeline
    pipeline = Pipeline(steps=[
        ('preprocessor', preprocessor),
        ('regressor', RandomForestRegressor(n_estimators=100, random_state=42, n_jobs=-1))
    ])
    
    # Fit model
    pipeline.fit(X_train, y_train)
    
    train_score = pipeline.score(X_train, y_train)
    test_score = pipeline.score(X_test, y_test)
    print(f"Model trained successfully!")
    print(f"Training R2 Score: {train_score:.4f}")
    print(f"Testing R2 Score: {test_score:.4f}")
    
    # Save model and preprocessor pipeline
    model_path = os.path.join(save_dir, 'car_price_model.pkl')
    joblib.dump(pipeline, model_path)
    print(f"Model saved to {model_path}")

def generate_plots(df, save_dir):
    print("Generating Matplotlib / Seaborn visualization plots...")
    import matplotlib.pyplot as plt
    
    # Create plots directory if it doesn't exist
    plots_dir = os.path.join(save_dir, '..', 'frontend', 'plots')
    os.makedirs(plots_dir, exist_ok=True)
    
    # Use dark theme style parameters matching our CSS design
    plt.rcParams.update({
        'figure.facecolor': '#090D1A',
        'axes.facecolor': '#161E34',
        'text.color': '#F1F5F9',
        'axes.labelcolor': '#94A3B8',
        'xtick.color': '#94A3B8',
        'ytick.color': '#94A3B8',
        'grid.color': '#2E3547',
        'grid.linestyle': '--',
        'grid.linewidth': 0.5,
        'font.family': 'sans-serif'
    })
    
    # Plot 1: Brand Price Boxplot
    fig, ax = plt.subplots(figsize=(12, 6))
    brand_order = df.groupby('Brand')['Selling_Price'].mean().sort_values(ascending=False).index
    box_data = [df[df['Brand'] == b]['Selling_Price'].values for b in brand_order]
    
    ax.boxplot(box_data, labels=brand_order, patch_artist=True,
               showfliers=False, 
               boxprops=dict(facecolor='#7C3AED', color='#00F5FF', alpha=0.7),
               capprops=dict(color='#94A3B8'),
               whiskerprops=dict(color='#94A3B8'),
               medianprops=dict(color='#00F5FF', linewidth=2))
                    
    plt.xticks(rotation=45, ha='right')
    ax.set_title('Used Car Selling Price Range by Brand (INR in Lakhs)', fontsize=14, pad=15, fontweight='bold', color='#FFFFFF')
    ax.set_ylabel('Selling Price (Lakhs)', fontsize=11)
    ax.grid(True, axis='y')
    plt.tight_layout()
    
    boxplot_path = os.path.join(plots_dir, 'brand_boxplot.png')
    plt.savefig(boxplot_path, dpi=300, facecolor=fig.get_facecolor(), edgecolor='none')
    plt.close()
    print(f"Brand boxplot saved to {boxplot_path}")
    
    # Plot 2: Correlation Heatmap Matrix
    fig, ax = plt.subplots(figsize=(8, 6))
    numeric_cols = ['Year', 'Mileage', 'Engine', 'Power', 'Original_Price', 'Selling_Price']
    corr_matrix = df[numeric_cols].corr()
    
    try:
        import seaborn as sns
        sns.heatmap(corr_matrix, annot=True, cmap='coolwarm', fmt=".2f", ax=ax,
                    cbar_kws={'label': 'Correlation Coefficient'},
                    annot_kws={'size': 10, 'weight': 'bold'})
        ax.set_xticklabels(numeric_cols, rotation=45, ha='right')
        ax.set_yticklabels(numeric_cols, rotation=0)
    except ImportError:
        # Custom Matplotlib Heatmap if seaborn is missing
        im = ax.imshow(corr_matrix, cmap='coolwarm', vmin=-1, vmax=1)
        ax.set_xticks(np.arange(len(numeric_cols)))
        ax.set_yticks(np.arange(len(numeric_cols)))
        ax.set_xticklabels(numeric_cols, rotation=45, ha='right')
        ax.set_yticklabels(numeric_cols)
        
        # Add labels inside cells
        for i in range(len(numeric_cols)):
            for j in range(len(numeric_cols)):
                val = corr_matrix.iloc[i, j]
                ax.text(j, i, f"{val:.2f}", ha="center", va="center", 
                         color="white" if abs(val) > 0.4 else "black", fontweight='bold')
                         
        fig.colorbar(im, ax=ax, label='Correlation Coefficient')
        
    ax.set_title('Automobile Specs Correlation Matrix', fontsize=14, pad=15, fontweight='bold', color='#FFFFFF')
    plt.tight_layout()
    
    heatmap_path = os.path.join(plots_dir, 'correlation_heatmap.png')
    plt.savefig(heatmap_path, dpi=300, facecolor=fig.get_facecolor(), edgecolor='none')
    plt.close()
    print(f"Heatmap saved to {heatmap_path}")

if __name__ == '__main__':
    backend_dir = os.path.dirname(os.path.abspath(__file__))
    
    # Generate data
    print("Generating synthetic automobile resale data...")
    car_df = generate_car_data(5000)
    
    # Save CSV
    csv_path = os.path.join(backend_dir, 'car_prices.csv')
    car_df.to_csv(csv_path, index=False)
    print(f"Dataset of {len(car_df)} cars saved to {csv_path}")
    
    # Train model
    train_model(car_df, backend_dir)
    
    # Generate Matplotlib/Seaborn plots
    generate_plots(car_df, backend_dir)

