#!/usr/bin/env python3
"""
BUILD SCRIPT: iLD Together Modular Interactive Prototype
Compiles modular styles and scripts into a single standalone HTML file.
"""

import os
import shutil

BASE_DIR = os.path.dirname(os.path.abspath(__file__))
SRC_DIR = os.path.join(BASE_DIR, "src")
STYLES_DIR = os.path.join(SRC_DIR, "styles")
SCRIPTS_DIR = os.path.join(SRC_DIR, "scripts")
TEMPLATE_PATH = os.path.join(SRC_DIR, "template.html")
OUTPUT_PATH = os.path.join(BASE_DIR, "index.demo.html")
ROOT_OUTPUT_PATH = os.path.join(os.path.dirname(BASE_DIR), "index.demo.html")

def build():
    print("==================================================")
    print("  iLD Together — Modular Prototype Build System   ")
    print("==================================================")
    
    # 1. Read template
    with open(TEMPLATE_PATH, "r", encoding="utf-8") as f:
        template = f.read()
        
    # 2. Combine CSS in sorted order
    css_files = sorted([f for f in os.listdir(STYLES_DIR) if f.endswith(".css")])
    css_parts = []
    total_css_bytes = 0
    for fname in css_files:
        p = os.path.join(STYLES_DIR, fname)
        with open(p, "r", encoding="utf-8") as f:
            content = f.read()
            total_css_bytes += len(content)
            css_parts.append(f"/* === STYLESHEET: {fname} === */\n" + content)
    combined_css = "\n\n".join(css_parts)
    print(f"✓ Combined {len(css_files)} CSS stylesheets ({total_css_bytes:,} bytes)")
    
    # 3. Combine JS in sorted order
    js_files = sorted([f for f in os.listdir(SCRIPTS_DIR) if f.endswith(".js")])
    js_parts = []
    total_js_bytes = 0
    for fname in js_files:
        p = os.path.join(SCRIPTS_DIR, fname)
        with open(p, "r", encoding="utf-8") as f:
            content = f.read()
            total_js_bytes += len(content)
            js_parts.append(f"// === MODULE: {fname} ===\n" + content)
    combined_js = "\n\n".join(js_parts)
    print(f"✓ Combined {len(js_files)} JS modules ({total_js_bytes:,} bytes)")
    
    # 4. Inject
    result = template.replace("/* <!-- INJECT_STYLES --> */", combined_css)
    result = result.replace("/* <!-- INJECT_SCRIPTS --> */", combined_js)
    
    # 5. Output
    with open(OUTPUT_PATH, "w", encoding="utf-8") as f:
        f.write(result)
    print(f"✓ Standalone output: {OUTPUT_PATH} ({len(result):,} bytes)")
    
    # Sync to root if desired
    if os.path.exists(os.path.dirname(ROOT_OUTPUT_PATH)):
        shutil.copyfile(OUTPUT_PATH, ROOT_OUTPUT_PATH)
        print(f"✓ Synchronized to root: {ROOT_OUTPUT_PATH}")

    # 6. Ensure assets (wallpapers and icons) are synchronized to output locations
    assets_dir = os.path.join(os.path.dirname(BASE_DIR), "04_Assets", "images")
    if os.path.exists(assets_dir):
        image_files = ["ild.png", "version-white.png", "version-yellow.png"]
        for img in image_files:
            src_img = os.path.join(assets_dir, img)
            if os.path.exists(src_img):
                # Copy to 01_Modular_Prototype
                dst_mod = os.path.join(BASE_DIR, img)
                shutil.copy2(src_img, dst_mod)
                # Copy to ild-code root
                dst_root = os.path.join(os.path.dirname(BASE_DIR), img)
                shutil.copy2(src_img, dst_root)
                # Copy to workspace root
                dst_ws = os.path.join(os.path.dirname(os.path.dirname(BASE_DIR)), img)
                shutil.copy2(src_img, dst_ws)
        print("✓ Synchronized 3 wallpaper assets to workspace, root, and prototype folders")
        
    print("==================================================")
    print("Build SUCCESS! 100% standalone, ready to run.")
    print("==================================================")

if __name__ == "__main__":
    build()
