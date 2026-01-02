# Clear Browser Cache - Favicon Update Instructions

## The v0 favicon is still showing because of browser cache!

### Quick Fix Steps:

1. **Open Browser DevTools**
   - Press `F12` or `Ctrl+Shift+I` (Windows) / `Cmd+Option+I` (Mac)

2. **Clear Service Worker Cache**
   - Go to **Application** tab (Chrome) or **Storage** tab (Firefox)
   - Click **Service Workers** in the left sidebar
   - Click **Unregister** for any registered service workers
   - Click **Clear storage** → **Clear site data**

3. **Clear Browser Cache**
   - In DevTools, go to **Network** tab
   - Check **"Disable cache"** checkbox
   - Keep DevTools open while testing

4. **Hard Refresh**
   - Press `Ctrl+Shift+R` (Windows) or `Cmd+Shift+R` (Mac)
   - Or right-click refresh button → **"Empty Cache and Hard Reload"**

5. **Manual Cache Clear (Alternative)**
   - Press `Ctrl+Shift+Delete` (Windows) or `Cmd+Shift+Delete` (Mac)
   - Select **"Cached images and files"**
   - Select **"All time"** for time range
   - Click **Clear data**

6. **Test Favicon Directly**
   - Visit: `http://localhost:3000/favicon.ico?v=2`
   - Should show your UDHAYAM favicon
   - If it shows v0 icon, the browser is still using cached version

### If Still Not Working:

1. **Try Incognito/Private Window**
   - Open a new incognito/private window
   - Visit `http://localhost:3000`
   - This bypasses all cache

2. **Check Service Worker**
   - DevTools → Application → Service Workers
   - Unregister all service workers
   - Reload page

3. **Clear All Site Data**
   - DevTools → Application → Storage
   - Click **"Clear site data"**
   - Reload page

### Verification:

After clearing cache, the favicon should be:
- **URL**: `https://res.cloudinary.com/dicccbpll/image/upload/v1765427904/udhayam/images/public/favicon.png`
- **Your UDHAYAM logo** (not the v0 icon)

The server is correctly configured - this is purely a browser cache issue!

