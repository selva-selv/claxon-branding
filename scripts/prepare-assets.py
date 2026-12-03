"""One-off: builds public/assets/{mockups,thumbs} and src/data/brands.json from the raw
photos in ../dilli (not committed). Needs Pillow. Run from the project root:
    python3 scripts/prepare-assets.py
Committed outputs are already included, so you only need this to change the image set."""
from PIL import Image, ImageOps
import glob, json, os
Image.MAX_IMAGE_PIXELS=None
ROOT=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
files=sorted(glob.glob(os.path.join(ROOT,'..','dilli','*.JPG')))
S=lambda n:''.join(c.lower() if c.isalnum() else '-' for c in n).strip('-')
# name, logo file, tagline (only text printed on Dilli's logo sheet), mockup indexes (cover first)
STUDIES=[
 ("Dear Kozhii","dear-kozhii","Your Happiness is our secret ingredient",[89,43,72,99,0,97,95,105]),
 ("Cam-brush","cam-brush","Crafted by lens, Styled by brush",[1,69,74,83,38,40,50,26,30,35,73,93,11]),
 ("SANFX","sanfx","Build in silence",[51,53,94,81,2,54]),
 ("Eat,and Happy","eat-and-happy","",[44,88,76,3]),
 ("Hiyara Foods","hiyara-foods","We know your taste",[86,71,4,6,55,104]),
 ("Cow Nest","cow-nest","",[33,21,82,42,63,5,10,48,90,80,52,34,41,102,107,31,46,67,17,24,79,92,49]),
 ("Unique Framezz","unique-framezz","Capture. Create. Cherish.",[64,32,15,23,56,60,59,22,98,7,8,9,12,14,27,61,106]),
 ("Jayaram Caterers","jayaram-caterers","Crafting celebrations. serving memories.",[96,62,58,13,103]),
 ("Dabba Daily Kitchen","dabba-daily-kitchen","Home feel in every bite",[16,65,29,68,75]),
 ("FDA Fine Dine Academy","fda-fine-dine-academy","India's Leading Food Business Academy",[87,91,101,18]),
 ("Basil Town","basil-town","",[39,19,84]),
 ("Cibo Craft Academy","cibo-craft-academy","",[85,37,78,20]),
 ("Trove","trove","",[36,45,57,100]),
 ("Ashwanth Home Foods","ashwanth-home-foods","home foods",[47,25]),
]
LOGO_ONLY=[("Amiltham's","amilthams"),("FD Food","fd-food"),("Sastha Hospitality Services","sastha-hospitality-services"),("Busy Mom's Kitchen","busy-moms-kitchen"),("Krunch Fiesta","krunch-fiesta"),("Kanchi Thailai Biriyani","kanchi-thailai-biriyani"),("Senthur Velan Hospitality Services","senthur-velan-hospitality-services"),("Aasan Pharmacy","aasan-pharmacy"),("real1ONE","real1one"),("Karthik Foods","karthik-foods"),("Indira Construction","indira-construction")]
SHEET=["basil-town","dear-kozhii","eat-and-happy","amilthams","fd-food","cow-nest","sanfx","jayaram-caterers","sastha-hospitality-services","ashwanth-home-foods","busy-moms-kitchen","krunch-fiesta","fda-fine-dine-academy","cibo-craft-academy","kanchi-thailai-biriyani","senthur-velan-hospitality-services","cam-brush","dabba-daily-kitchen","trove","aasan-pharmacy","real1one","karthik-foods","unique-framezz","hiyara-foods","indira-construction"]
M=os.path.join(ROOT,'public/assets/mockups'); T=os.path.join(ROOT,'public/assets/thumbs')
os.makedirs(M,exist_ok=True); os.makedirs(T,exist_ok=True)
brands=[]
for n,logo,tag,idx in STUDIES:
    imgs=[]
    for i in idx:
        im=ImageOps.exif_transpose(Image.open(files[i])).convert('RGB')
        big=im.resize((1600,round(im.height*1600/im.width)),Image.LANCZOS) if im.width>1600 else im
        th=im.resize((720,round(im.height*720/im.width)),Image.LANCZOS) if im.width>720 else im
        big.save(f'{M}/m{i:03d}.jpg',quality=80,optimize=True,progressive=True)
        th.save(f'{T}/m{i:03d}.jpg',quality=74,optimize=True,progressive=True)
        imgs.append({"src":f"m{i:03d}.jpg","w":big.width,"h":big.height,"tw":th.width,"th":th.height})
    brands.append({"slug":S(n),"name":n,"logo":logo,"tagline":tag,"images":imgs})
names={b["logo"]:b["name"] for b in brands}; names.update({s:n for n,s in LOGO_ONLY})
slugs={b["logo"]:b["slug"] for b in brands}
wall=[{"name":names[s],"logo":s,"slug":slugs.get(s)} for s in SHEET]
json.dump({"brands":brands,"wall":wall},open(os.path.join(ROOT,'src/data/brands.json'),'w'),indent=1,ensure_ascii=False)
print(len(brands),'case studies',len(wall),'wall')
