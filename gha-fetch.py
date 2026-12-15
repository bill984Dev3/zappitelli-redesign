import json,os,subprocess,sys,urllib.request,time
man=json.load(open('img-manifest.json'))
UP='https://staging2.zappitellihomes.com/wp-content/uploads/'
fail=[]
err=''
for i,u in enumerate(man):
    rel=u[len(UP):]
    isimg=rel.rsplit('.',1)[-1].lower() in ('jpg','jpeg','png','webp')
    out='assets/img/u/'+(rel.rsplit('.',1)[0]+'.webp' if isimg else rel)
    if os.path.exists(out): continue
    os.makedirs(os.path.dirname(out),exist_ok=True)
    tmp='/tmp/dl.'+rel.rsplit('.',1)[-1].lower()
    ok=False
    for a in range(3):
        try:
            req=urllib.request.Request(u,headers={'User-Agent':'Mozilla/5.0 (image migration)'})
            with urllib.request.urlopen(req,timeout=60) as r, open(tmp,'wb') as w: w.write(r.read())
            ok=True;break
        except Exception as e:
            err=str(e);time.sleep(2+a*3)
    if not ok: fail.append(u+' :: '+err); continue
    if isimg:
        try:
            from PIL import Image, ImageOps
            im=ImageOps.exif_transpose(Image.open(tmp))
            if im.mode in ('P','CMYK'): im=im.convert('RGBA' if 'transparency' in im.info or im.mode=='P' else 'RGB')
            if im.width>1920: im=im.resize((1920,int(im.height*1920/im.width)),Image.LANCZOS)
            im.save(out,'WEBP',quality=78,method=5)
        except Exception as e:
            fail.append(u+' :: convert '+str(e)[:120]); continue
    else:
        os.replace(tmp,out)
    if i%50==0: print(i,'/',len(man),flush=True)
print('done. failures:',len(fail))
open('fetch-failures.txt','w').write('\n'.join(fail))
sys.exit(1 if fail else 0)
