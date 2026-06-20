import urllib.request
import re
import ssl

ctx = ssl.create_default_context()
ctx.check_hostname = False
ctx.verify_mode = ssl.CERT_NONE

url = "https://www.pinterest.com/pin/1074530792346357440/sent/?invite_code=afbd85ead7e24352bc36a0e8289f4762&sender=1001769648271917203&sfo=1"
print(f"Crawling {url}...")

try:
    req = urllib.request.Request(
        url, 
        headers={'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36'}
    )
    with urllib.request.urlopen(req, context=ctx) as response:
        html = response.read().decode('utf-8', errors='ignore')
        
        # Look for any .mp4 URLs in the HTML
        mp4s = re.findall(r'https?://[^\s"\'><]+?\.mp4[^\s"\'><]*', html)
        print("MP4s:")
        for m in set(mp4s):
            print(m)
            
        # Look for image URLs
        images = re.findall(r'https?://i\.pinimg\.com/[^\s"\'><]+?\.jpg', html)
        print("\nImages:")
        for img in set(images)[:10]:
            print(img)
except Exception as e:
    print(f"Error: {e}")
