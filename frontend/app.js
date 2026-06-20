// Frontend Controller - AutoValue AI

document.addEventListener('DOMContentLoaded', () => {
    // State management
    const state = {
        activeTab: 'dashboard-tab',
        analyticsData: null,
        explorer: {
            page: 1,
            limit: 10,
            search: '',
            totalPages: 1
        },
        charts: {} // Store Chart.js instances to destroy them before re-render
    };

    // DOM Elements
    const navItems = document.querySelectorAll('.nav-item');
    const tabContents = document.querySelectorAll('.tab-content');
    const pageTitle = document.getElementById('page-title');
    const pageSubtitle = document.getElementById('page-subtitle');
    
    // TAB Element Hooks
    const dashboardTab = document.getElementById('dashboard-tab');
    const estimatorTab = document.getElementById('estimator-tab');
    const explorerTab = document.getElementById('explorer-tab');

    // API Config
    const API_URL = window.location.origin; // Same host

    // Initialize application
    init();

    function init() {
        setupNavigation();
        loadDashboardData();
        setupEstimatorForm();
        setupExplorer();
    }

    // ----------------------------------------------------
    // Tab Navigation Logic
    // ----------------------------------------------------
    function setupNavigation() {
        navItems.forEach(item => {
            item.addEventListener('click', () => {
                const targetTab = item.getAttribute('data-tab');
                if (state.activeTab === targetTab) return;

                // Toggle active menu item
                navItems.forEach(nav => nav.classList.remove('active'));
                item.classList.add('active');

                // Toggle active tab content
                tabContents.forEach(content => {
                    content.classList.remove('active');
                });
                
                const activeContent = document.getElementById(targetTab);
                activeContent.classList.add('active');
                state.activeTab = targetTab;

                // Update Header Text dynamically
                updateHeader(targetTab);
                
                // Perform tab-specific updates if needed
                if (targetTab === 'dashboard-tab' && !state.analyticsData) {
                    loadDashboardData();
                } else if (targetTab === 'explorer-tab') {
                    loadExplorerData();
                }
            });
        });
    }

    function updateHeader(tabId) {
        if (tabId === 'dashboard-tab') {
            pageTitle.innerText = "Market Dashboard";
            pageSubtitle.innerText = "Real-time analysis and value distribution of the pre-owned automobile industry";
        } else if (tabId === 'estimator-tab') {
            pageTitle.innerText = "Price Estimator";
            pageSubtitle.innerText = "Determine the fair market resale value of your car using pre-trained ML models";
        } else if (tabId === 'explorer-tab') {
            pageTitle.innerText = "Dataset Explorer";
            pageSubtitle.innerText = "Browse and search through the historical car listings and statistics dataset";
        }
    }

    // ----------------------------------------------------
    // Tab 1: Dashboard Analytics & Charts
    // ----------------------------------------------------
    async function loadDashboardData() {
        try {
            const response = await fetch(`${API_URL}/api/analytics`);
            if (!response.ok) throw new Error("Failed to fetch analytics");
            
            const data = await response.json();
            state.analyticsData = data;
            
            // Populate Stats Cards
            renderStats(data.summary);
            
            // Render Charts
            renderBrandChart(data.brand_analysis);
            renderDepreciationChart(data.depreciation_analysis);
            renderMileageChart(data.mileage_relation);
            renderFuelChart(data.distributions.fuel_type);
            renderTransChart(data.distributions.transmission);
            renderImportanceChart(data.feature_importances);
        } catch (error) {
            console.error("Dashboard error:", error);
            // Handle error state gracefully in UI
        }
    }

    function renderStats(summary) {
        if (!summary) return;
        document.getElementById('stat-total-cars').innerText = summary.total_cars.toLocaleString();
        document.getElementById('stat-avg-price').innerText = `₹${summary.avg_price_lakhs} Lakh`;
        document.getElementById('stat-top-brand').innerText = summary.most_common_brand;
        
        const avgAge = (2026 - summary.avg_year).toFixed(1);
        document.getElementById('stat-avg-age').innerText = `${avgAge} Years`;
    }

    // Chart.js helper to avoid overlapping charts
    function registerChart(name, chartInstance) {
        if (state.charts[name]) {
            state.charts[name].destroy();
        }
        state.charts[name] = chartInstance;
    }

    function renderBrandChart(brandData) {
        const brands = brandData.map(d => d.Brand);
        const avgPrices = brandData.map(d => d.avg_price);
        const origPrices = brandData.map(d => d.avg_original_price);
        
        const ctx = document.getElementById('brandChart').getContext('2d');
        const chart = new Chart(ctx, {
            type: 'bar',
            data: {
                labels: brands,
                datasets: [
                    {
                        label: 'Average Resale Price',
                        data: avgPrices,
                        backgroundColor: '#00F5FF',
                        borderRadius: 6
                    },
                    {
                        label: 'Average Original Price',
                        data: origPrices,
                        backgroundColor: 'rgba(124, 58, 237, 0.4)',
                        borderRadius: 6
                    }
                ]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: {
                        labels: { color: '#94A3B8', font: { family: 'Plus Jakarta Sans' } }
                    },
                    tooltip: {
                        callbacks: {
                            label: function(context) {
                                return ` ${context.dataset.label}: ₹${context.raw.toFixed(2)} Lakh`;
                            }
                        }
                    }
                },
                scales: {
                    x: {
                        grid: { color: 'rgba(255,255,255,0.05)' },
                        ticks: { color: '#94A3B8' }
                    },
                    y: {
                        grid: { color: 'rgba(255,255,255,0.05)' },
                        ticks: { color: '#94A3B8' },
                        title: {
                            display: true,
                            text: 'Value (₹ in Lakhs)',
                            color: '#94A3B8'
                        }
                    }
                }
            }
        });
        registerChart('brand', chart);
    }

    function renderDepreciationChart(depData) {
        const years = depData.map(d => d.Year);
        const resale = depData.map(d => d.avg_price);
        const original = depData.map(d => d.avg_original_price);
        
        const ctx = document.getElementById('depreciationChart').getContext('2d');
        const chart = new Chart(ctx, {
            type: 'line',
            data: {
                labels: years,
                datasets: [
                    {
                        label: 'Resale Price Trend',
                        data: resale,
                        borderColor: '#00F5FF',
                        backgroundColor: 'rgba(0, 245, 255, 0.1)',
                        fill: true,
                        tension: 0.3,
                        borderWidth: 3
                    },
                    {
                        label: 'Original Cost New',
                        data: original,
                        borderColor: '#7C3AED',
                        backgroundColor: 'transparent',
                        borderDash: [5, 5],
                        borderWidth: 2,
                        tension: 0.3
                    }
                ]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: {
                        labels: { color: '#94A3B8' }
                    }
                },
                scales: {
                    x: {
                        grid: { color: 'rgba(255,255,255,0.03)' },
                        ticks: { color: '#94A3B8' }
                    },
                    y: {
                        grid: { color: 'rgba(255,255,255,0.05)' },
                        ticks: { color: '#94A3B8' },
                        title: {
                            display: true,
                            text: 'Price (₹ in Lakhs)',
                            color: '#94A3B8'
                        }
                    }
                }
            }
        });
        registerChart('depreciation', chart);
    }

    function renderMileageChart(mileageData) {
        const points = mileageData.map(d => ({ x: d.Mileage, y: d.Selling_Price }));
        
        const ctx = document.getElementById('mileageChart').getContext('2d');
        const chart = new Chart(ctx, {
            type: 'scatter',
            data: {
                datasets: [{
                    label: 'Individual Cars',
                    data: points,
                    backgroundColor: 'rgba(124, 58, 237, 0.5)',
                    borderColor: '#7C3AED',
                    borderWidth: 1,
                    pointRadius: 4,
                    hoverPointRadius: 6
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: { display: false }
                },
                scales: {
                    x: {
                        title: { display: true, text: 'Mileage Driven (km)', color: '#94A3B8' },
                        grid: { color: 'rgba(255,255,255,0.03)' },
                        ticks: { color: '#94A3B8' }
                    },
                    y: {
                        title: { display: true, text: 'Resale Price (₹ Lakh)', color: '#94A3B8' },
                        grid: { color: 'rgba(255,255,255,0.05)' },
                        ticks: { color: '#94A3B8' }
                    }
                }
            }
        });
        registerChart('mileage', chart);
    }

    function renderFuelChart(fuelData) {
        const labels = fuelData.map(d => d.name);
        const values = fuelData.map(d => d.value);
        
        const ctx = document.getElementById('fuelChart').getContext('2d');
        const chart = new Chart(ctx, {
            type: 'doughnut',
            data: {
                labels: labels,
                datasets: [{
                    data: values,
                    backgroundColor: ['#7C3AED', '#3B82F6', '#00F5FF', '#10B981'],
                    borderColor: '#151B2C',
                    borderWidth: 2
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: {
                        position: 'right',
                        labels: { color: '#94A3B8' }
                    }
                }
            }
        });
        registerChart('fuel', chart);
    }

    function renderTransChart(transData) {
        const labels = transData.map(d => d.name);
        const values = transData.map(d => d.value);
        
        const ctx = document.getElementById('transChart').getContext('2d');
        const chart = new Chart(ctx, {
            type: 'doughnut',
            data: {
                labels: labels,
                datasets: [{
                    data: values,
                    backgroundColor: ['#00F5FF', '#7C3AED'],
                    borderColor: '#151B2C',
                    borderWidth: 2
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: {
                        position: 'right',
                        labels: { color: '#94A3B8' }
                    }
                }
            }
        });
        registerChart('transmission', chart);
    }

    function renderImportanceChart(importanceData) {
        // Sort features ascending to look better in horizontal bars
        const sorted = [...importanceData].sort((a,b) => a.importance - b.importance);
        const features = sorted.map(d => d.parent_feature);
        const importances = sorted.map(d => d.importance);
        
        const ctx = document.getElementById('importanceChart').getContext('2d');
        const chart = new Chart(ctx, {
            type: 'bar',
            data: {
                labels: features,
                datasets: [{
                    label: 'Valuation Weight (%)',
                    data: importances,
                    backgroundColor: 'rgba(0, 245, 255, 0.8)',
                    borderColor: '#00F5FF',
                    borderWidth: 1,
                    borderRadius: 4,
                }]
            },
            options: {
                indexAxis: 'y',
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: { display: false }
                },
                scales: {
                    x: {
                        grid: { color: 'rgba(255,255,255,0.03)' },
                        ticks: { color: '#94A3B8' },
                        title: { display: true, text: 'Importance Weight (%)', color: '#94A3B8' }
                    },
                    y: {
                        grid: { display: false },
                        ticks: { color: '#94A3B8' }
                    }
                }
            }
        });
        registerChart('importance', chart);
    }


    // ----------------------------------------------------
    // Tab 2: Resale Value Estimator Form Submit
    // ----------------------------------------------------
    function setupEstimatorForm() {
        const form = document.getElementById('estimator-form');
        const placeholder = document.getElementById('result-placeholder');
        const loading = document.getElementById('result-loading');
        const display = document.getElementById('result-display');
        
        form.addEventListener('submit', async (e) => {
            e.preventDefault();
            
            // Show loading state
            placeholder.classList.add('hidden');
            display.classList.add('hidden');
            loading.classList.remove('hidden');
            
            // Gather inputs
            const payload = {
                Brand: document.getElementById('brand-select').value,
                Year: parseInt(document.getElementById('year-select').value),
                Mileage: parseInt(document.getElementById('mileage-input').value),
                Fuel_Type: document.getElementById('fuel-select').value,
                Transmission: document.getElementById('trans-select').value,
                Owner_Type: document.getElementById('owner-select').value,
                Engine: parseInt(document.getElementById('engine-input').value),
                Power: parseInt(document.getElementById('power-input').value),
                Seats: parseInt(document.getElementById('seats-select').value)
            };

            try {
                const response = await fetch(`${API_URL}/api/predict`, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify(payload)
                });

                if (!response.ok) throw new Error("Estimation failed");
                const result = await response.json();
                
                // Hide loading, show results
                loading.classList.add('hidden');
                display.classList.remove('hidden');
                
                // Apply metrics to UI
                animatePrice(result.estimated_price_lakhs, result.estimated_price_inr);
                document.getElementById('res-orig-price').innerText = result.original_price_formatted;
                document.getElementById('res-dep-pct').innerText = `${result.depreciation_percent}%`;
                document.getElementById('res-power-ratio').innerText = `${result.engine_power_ratio} bhp/L`;
                
                // Depreciation bars animation width
                document.getElementById('age-dep-lbl').innerText = `${result.age_impact_percent}%`;
                document.getElementById('age-dep-bar').style.width = `${result.age_impact_percent}%`;
                
                document.getElementById('mileage-dep-lbl').innerText = `${result.mileage_impact_percent}%`;
                document.getElementById('mileage-dep-bar').style.width = `${result.mileage_impact_percent}%`;
                
            } catch (error) {
                console.error("Valuation error:", error);
                loading.classList.add('hidden');
                placeholder.classList.remove('hidden');
                alert("Error calling pricing service. Ensure your model server is active.");
            }
        });
    }

    // Micro-animation for price reveal (count up)
    function animatePrice(targetLakhs, targetRaw) {
        const priceEl = document.getElementById('res-price');
        const rawPriceEl = document.getElementById('res-raw-price');
        
        let start = 0;
        const duration = 1200; // ms
        const steps = 60;
        const increment = targetLakhs / steps;
        const stepTime = duration / steps;
        
        let currentStep = 0;
        
        const timer = setInterval(() => {
            currentStep++;
            start += increment;
            
            if (currentStep >= steps) {
                clearInterval(timer);
                priceEl.innerText = `₹${targetLakhs.toFixed(2)} Lakh`;
                rawPriceEl.innerText = `Approx. ₹ ${targetRaw.toLocaleString('en-IN')}`;
            } else {
                priceEl.innerText = `₹${start.toFixed(2)} Lakh`;
                const tempRaw = Math.round(start * 100000);
                rawPriceEl.innerText = `Approx. ₹ ${tempRaw.toLocaleString('en-IN')}`;
            }
        }, stepTime);
    }


    // ----------------------------------------------------
    // Tab 3: Dataset Explorer Grid
    // ----------------------------------------------------
    function setupExplorer() {
        const searchInput = document.getElementById('db-search');
        const btnPrev = document.getElementById('pag-prev');
        const btnNext = document.getElementById('pag-next');
        
        // Debounced search to prevent heavy query hits
        let searchTimeout;
        searchInput.addEventListener('input', (e) => {
            clearTimeout(searchTimeout);
            searchTimeout = setTimeout(() => {
                state.explorer.search = e.target.value;
                state.explorer.page = 1; // reset page on search
                loadExplorerData();
            }, 300);
        });

        btnPrev.addEventListener('click', () => {
            if (state.explorer.page > 1) {
                state.explorer.page--;
                loadExplorerData();
            }
        });

        btnNext.addEventListener('click', () => {
            if (state.explorer.page < state.explorer.totalPages) {
                state.explorer.page++;
                loadExplorerData();
            }
        });
    }

    async function loadExplorerData() {
        const { page, limit, search } = state.explorer;
        let url = `${API_URL}/api/cars?page=${page}&limit=${limit}`;
        if (search) {
            url += `&search=${encodeURIComponent(search)}`;
        }

        try {
            const response = await fetch(url);
            if (!response.ok) throw new Error("Failed to load records");
            
            const result = await response.json();
            state.explorer.totalPages = result.total_pages;
            
            // Update Toolbar display
            const total = result.total_records;
            const start = total === 0 ? 0 : (page - 1) * limit + 1;
            const end = Math.min(page * limit, total);
            
            document.getElementById('db-count-start').innerText = start;
            document.getElementById('db-count-end').innerText = end;
            document.getElementById('db-count-total').innerText = total;
            
            // Pagination text
            document.getElementById('pag-current').innerText = page;
            document.getElementById('pag-total').innerText = result.total_pages || 1;
            
            // Buttons status
            document.getElementById('pag-prev').disabled = page === 1;
            document.getElementById('pag-next').disabled = page === result.total_pages || result.total_pages === 0;
            
            // Render table records
            renderTable(result.data);
            
        } catch (error) {
            console.error("Explorer load error:", error);
        }
    }

    function renderTable(cars) {
        const tbody = document.getElementById('db-tbody');
        tbody.innerHTML = ''; // clear table
        
        if (cars.length === 0) {
            tbody.innerHTML = `<tr><td colspan="11" style="text-align: center; padding: 2rem;">No matching listings found.</td></tr>`;
            return;
        }

        cars.forEach(car => {
            const tr = document.createElement('tr');
            
            tr.innerHTML = `
                <td><strong>${car.Brand}</strong></td>
                <td>${car.Year}</td>
                <td>${car.Mileage.toLocaleString('en-IN')}</td>
                <td>${car.Fuel_Type}</td>
                <td>${car.Transmission}</td>
                <td>${car.Owner_Type}</td>
                <td>${car.Engine} CC</td>
                <td>${car.Power} bhp</td>
                <td>${car.Seats}</td>
                <td>₹${car.Original_Price.toFixed(2)} Lakh</td>
                <td>₹${car.Selling_Price.toFixed(2)} Lakh</td>
            `;
            
            tbody.appendChild(tr);
        });
    }
});
