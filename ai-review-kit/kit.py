#!/usr/bin/env python3
"""Платформа отбора ИИ-кадров: развернуть в новый проект и загружать итерации.

  python3 kit.py new <папка проекта> --config cfg.json     создать страницы (cfg — см. example.config.json)
  python3 kit.py config <папка проекта>                    пересобрать config.js после правки ai.config.json
  python3 kit.py update <папка проекта>                    обновить код страниц из шаблона, данные не трогает
  python3 kit.py add <папка проекта> <папка с кадрами> [--title "..."] [--to N] [--dry]
                                                           новая итерация (или добавка в N) прямо в базу
  python3 kit.py stills <папка проекта> <папка>            кадры со съёмки → ai-progress/st/<код>.jpg
Папка проекта — путь внутри репозитория, например agrobank-deposits.
"""
import argparse,json,os,random,re,shutil,string,sys,time,urllib.parse,urllib.request
HERE=os.path.dirname(os.path.abspath(__file__));REPO=os.path.dirname(HERE);TPL=os.path.join(HERE,'template')
SB="https://ntlgjajvqegubmexstpk.supabase.co";KEY="sb_publishable_HB2UMlmfWLYxq89P7E3bNg_h6P5PRs3"  # publishable, не secret
SITE="https://treatment.mubinov.uz/"
PAGES=['ai-review-core','ai-review-n','ai-review-add','ai-progress','ai-pick']
JS_TAIL='''
AIR.norm=n=>"_"+String(n).replace(/\\.[a-z0-9]+$/i,"").replace(/\\s*\\(\\d+\\)$/,"").toLowerCase().replace(/[^a-z0-9а-яё]+/gi,"_")+"_";
AIR.hit=n=>{const s=AIR.norm(n);let b=null;AIR.shots.forEach(x=>(x.keys||[x.c]).forEach(k=>{const q="_"+k.toLowerCase().replace(/[^a-z0-9а-яё]+/gi,"_").replace(/^_|_$/g,"")+"_",i=s.indexOf(q);if(i>=0&&(!b||q.length>b.q.length))b={x,q,i}}));return b};
AIR.match=n=>{const b=AIR.hit(n);return b&&b.x};
AIR.variant=n=>{const s=AIR.norm(n),b=AIR.hit(n);return (b?s.slice(b.i+b.q.length):s).replace(/_+/g," ").trim()||"v1"};
'''
def die(t):sys.exit("Ошибка: "+t)
def load(p):
    f=os.path.join(p,'ai.config.json')
    if not os.path.exists(f):die("нет "+f)
    return check(json.load(open(f,encoding='utf8')))
def check(c):
    for k in('prefix','name','shots'):
        if not c.get(k):die("в конфиге нет поля "+k)
    if not re.fullmatch(r'[a-z0-9-]+',c['prefix']):die("prefix — латиница, цифры, дефис")
    if c['prefix']=='mg-ai':die("prefix mg-ai занят проектом MG")
    codes=[x['c'] for x in c['shots']]
    if len(set(codes))!=len(codes):die("коды шотов повторяются")
    bad=[x for x in codes if not re.fullmatch(r'[A-Za-z0-9_-]+',x)]
    if bad:die("коды шотов — латиница, цифры, _ : "+str(bad))
    c.setdefault('full',c['name']);c.setdefault('agency','Агентство');c.setdefault('teamLabel','Команда')
    c.setdefault('people',[]);c.setdefault('quick',[p[0] for p in c['people']][:3])
    if c['agency'] not in[p[0] for p in c['people']]:c['people'].append([c['agency'],['agency','агентство']])
    c.setdefault('groups',[['all','Все кадры']]);g=[x[0] for x in c['groups']]
    for x in c['shots']:
        x.setdefault('l',x['c']);x.setdefault('s',g[0]);x.setdefault('bg',True)
        if x['s'] not in g:die(f"у шота {x['c']} группа {x['s']} не описана в groups")
    c.setdefault('pv',[]);c.setdefault('picks',{});return c
def write_config(p,c):
    pub={**c,'sb':SB,'key':KEY}
    open(os.path.join(p,'config.js'),'w',encoding='utf8').write('/* Собрано из ai.config.json командой kit.py config. Руками не править. */\nwindow.AIR='+json.dumps(pub,ensure_ascii=False,indent=1)+';'+JS_TAIL)
def write_pages(p,c):
    v=str(int(time.time()))
    for d in PAGES:
        for r,_,fs in os.walk(os.path.join(TPL,d)):
            for f in fs:
                src=os.path.join(r,f);dst=os.path.join(p,os.path.relpath(src,TPL));os.makedirs(os.path.dirname(dst),exist_ok=True)
                s=open(src,encoding='utf8').read()
                if f.endswith('.html'):s=s.replace('{{NAME}}',c['name']).replace('{{FULL}}',c['full']).replace('{{V}}',v)
                open(dst,'w',encoding='utf8').write(s)
    for d in('ai-review-pv','ai-progress/st','ai-pick/img'):os.makedirs(os.path.join(p,d),exist_ok=True)
def url(p):return SITE+os.path.relpath(os.path.abspath(p),REPO).replace(os.sep,'/')+'/'
def links(p,n=None):
    u=url(p);print("Обзор:      "+u+"ai-progress/\nСтатусы:    "+u+"ai-progress/edit/\nДобавить:   "+u+"ai-review-add/")
    if n:print(f"Итерация {n}, для нас:       {u}ai-review-n/?n={n}\nИтерация {n}, для агентства: {u}ai-review-n/?n={n}&agency\nСводка и PDF: {u}ai-review-n/summary/?n={n}")
def req(path,data=None,ct='application/json',extra=None):
    h={'apikey':KEY,'Authorization':'Bearer '+KEY,**(extra or{})}
    if data is not None:h['Content-Type']=ct
    return urllib.request.urlopen(urllib.request.Request(SB+path,data=data,method='GET' if data is None else 'POST',headers=h),timeout=120).read()
def rows(pid):
    out=[];off=0
    while 1:
        j=json.loads(req(f"/rest/v1/shots?project_id=eq.{pid}&select=id,data&order=id&limit=1000&offset={off}"));out+=j;off+=1000
        if len(j)<1000:return[x['data'] for x in out if x.get('data') and not x['data'].get('del')]
def put(rs):req('/rest/v1/shots?on_conflict=id',json.dumps(rs).encode(),extra={'Prefer':'resolution=merge-duplicates,return=minimal'})
def norm(n):return'_'+re.sub(r'[^a-z0-9а-яё]+','_',re.sub(r'\s*\(\d+\)$','',re.sub(r'\.[a-z0-9]+$','',n,flags=re.I)).lower())+'_'
def hit(c,n):
    s=norm(n);b=None
    for x in c['shots']:
        for k in x.get('keys') or[x['c']]:
            q='_'+re.sub(r'[^a-z0-9а-яё]+','_',k.lower()).strip('_')+'_';i=s.find(q)
            if i>=0 and(not b or len(q)>len(b[1])):b=(x,q,i)
    return s,b
def poster(f):
    """Обложка видео: <имя>.poster.jpg рядом или кадр из середины (нужен ffmpeg)."""
    import subprocess
    j=f[:-4]+'.poster.jpg'
    if os.path.exists(j):return open(j,'rb').read()
    t=float(subprocess.check_output(['ffprobe','-v','error','-show_entries','format=duration','-of','csv=p=0',f]))/2
    return subprocess.check_output(['ffmpeg','-v','error','-ss',str(t),'-i',f,'-frames:v','1','-q:v','2','-f','image2pipe','-c:v','mjpeg','-'])
def add(p,src,title,to,dry):
    from PIL import Image;import hashlib,io
    Image.MAX_IMAGE_PIXELS=None
    c=load(p);px=c['prefix'];R=rows(px+'-iters');im=[d for d in R if d.get('kind')=='it-img'];me={d['n']:d for d in R if d.get('kind')=='it-meta'}
    N=to or max([0,*me])+1
    if to and to not in me:die(f"итерации {to} нет, есть: {sorted(me)}")
    now=int(time.time()*1000);seen=set();ids={d['id'] for d in im if d['n']==N};new=[]
    fs=sorted(f for f in os.listdir(src) if re.search(r'\.(png|jpe?g|webp|mp4)$',f,re.I) and not re.search(r'\.poster\.\w+$',f,re.I))
    if not fs:die("в папке нет картинок")
    for f in fs:
        raw=open(os.path.join(src,f),'rb').read();h=hashlib.md5(raw).hexdigest()
        if h in seen:print("дубль, пропущен:",f);continue
        seen.add(h);s,b=hit(c,f);x=b[0] if b else None
        var=(s[b[2]+len(b[1]):] if b else s).replace('_',' ').strip() or 'v1'
        i=re.sub(r'[^\w.-]+','_',re.sub(r'\s*\(\d+\)$','',re.sub(r'\.[a-z0-9]+$','',f,flags=re.I)),flags=re.A)
        while i in ids:i+='_'+''.join(random.choices(string.ascii_lowercase,k=4))
        ids.add(i);pr=sorted([d for d in im if x and d.get('code')==x['c'] and d['n']<N],key=lambda d:(-d['n'],-d.get('t',0)))
        if f.lower().endswith('.mp4') and len(raw)>50*2**20:die('видео больше 50 МБ: '+f)
        d=dict(kind='it-img',n=N,id=i,code=x['c'] if x else'',g=x['l'] if x else c['name'],var=var,pv=(x or{}).get('pv',''),by='Claude',t=now)
        if pr:q=pr[0];d.update(prev=q['u'],prevName=f"итерация {q['n']} ({q['var']})",prevRef=dict(pid=f"{px}-review-r{q['n']}",img=q['id']))
        if to:d['addT']=now
        print(f"{'!! шот не узнан' if not x else x['c']:<20} {var:<30} прошлая: {d.get('prevName','—')}   {f}");new.append((d,raw,f))
    if dry:print("Проверка без загрузки: итерация",N);return
    rnd=''.join(random.choices(string.ascii_lowercase+string.digits,k=5))
    base=len([d for d in im if d['n']==N])
    for o,(d,raw,f) in enumerate(new):
        vraw=None
        if f.lower().endswith('.mp4'):vraw=raw;raw=poster(os.path.join(src,f))
        I=Image.open(io.BytesIO(raw)).convert('RGB');d['w'],d['h']=I.size;d['ord']=base+o
        for k,W,q,sub in(('u',2400,86,''),('ut',720,80,'t/')):
            J=I if I.width<=W else I.resize((W,round(I.height*W/I.width)),Image.LANCZOS);buf=io.BytesIO();J.save(buf,'JPEG',quality=q,progressive=True)
            path=f"{px}-iters/r{N}/{sub}{d['id']}-{rnd}.jpg";req('/storage/v1/object/media/'+urllib.parse.quote(path),buf.getvalue(),'image/jpeg',{'cache-control':'max-age=31536000'});d[k]=f"{SB}/storage/v1/object/public/media/{path}"
        if vraw:
            path=f"{px}-iters/r{N}/v/{d['id']}-{rnd}.mp4";req('/storage/v1/object/media/'+urllib.parse.quote(path),vraw,'video/mp4',{'cache-control':'max-age=31536000'});d['vid']=f"{SB}/storage/v1/object/public/media/{path}"
        put([dict(id=f"it:{N}:{d['id']}",project_id=px+'-iters',data=d)]);print("загружен",d['id'])
    al=[d for d in im if d['n']==N]+[x[0] for x in new];old=me.get(N,{})
    m={**old,'kind':'it-meta','n':N,'title':title or old.get('title',''),'date':old.get('date') or time.strftime('%d.%m'),'created':old.get('created') or now,'frames':len(al),'shots':sorted({d['code'] for d in al if d['code']}),'by':'Claude'}
    if to:m['lastAdd']=now
    put([dict(id=f"itm:{N}",project_id=px+'-iters',data=m)]);links(p,N)
def main():
    a=argparse.ArgumentParser(description=__doc__,formatter_class=argparse.RawDescriptionHelpFormatter);s=a.add_subparsers(dest='cmd',required=True)
    q=s.add_parser('new');q.add_argument('project');q.add_argument('--config',required=True)
    for n in('config','update'):s.add_parser(n).add_argument('project')
    q=s.add_parser('add');q.add_argument('project');q.add_argument('images');q.add_argument('--title',default='');q.add_argument('--to',type=int);q.add_argument('--dry',action='store_true')
    q=s.add_parser('stills');q.add_argument('project');q.add_argument('images')
    o=a.parse_args();p=os.path.join(REPO,o.project)
    if o.cmd=='new':
        c=check(json.load(open(o.config,encoding='utf8')))
        ex=[d for d in PAGES+['config.js','ai.config.json'] if os.path.exists(os.path.join(p,d))]
        if ex:die(f"в {o.project} уже есть {ex}. Для обновления кода — kit.py update")
        for r in os.listdir(REPO):
            f=os.path.join(REPO,r,'ai.config.json')
            if os.path.exists(f) and json.load(open(f,encoding='utf8')).get('prefix')==c['prefix']:die(f"prefix {c['prefix']} уже занят в {r}")
        os.makedirs(p,exist_ok=True);json.dump(c,open(os.path.join(p,'ai.config.json'),'w',encoding='utf8'),ensure_ascii=False,indent=1);write_config(p,c);write_pages(p,c);links(p)
    elif o.cmd in('config','update'):
        c=load(p);write_config(p,c)
        if o.cmd=='config':
            v=str(int(time.time()))
            for d in PAGES:
                for r,_,fs in os.walk(os.path.join(p,d)):
                    for f in fs:
                        if f.endswith('.html'):
                            t=os.path.join(r,f);x=open(t,encoding='utf8').read();open(t,'w',encoding='utf8').write(re.sub(r'config\.js\?v=\d+','config.js?v='+v,x))
        else:write_pages(p,c)
        print("готово")
    elif o.cmd=='add':add(p,o.images,o.title,o.to,o.dry)
    elif o.cmd=='stills':
        from PIL import Image
        c=load(p);d=os.path.join(p,'ai-progress/st');os.makedirs(d,exist_ok=True)
        for f in sorted(os.listdir(o.images)):
            if not re.search(r'\.(png|jpe?g|webp)$',f,re.I):continue
            b=hit(c,f)[1]
            if not b:print("не узнан:",f);continue
            I=Image.open(os.path.join(o.images,f)).convert('RGB');I.thumbnail((720,720));I.save(os.path.join(d,b[0]['c']+'.jpg'),quality=80);print(b[0]['c'],'←',f)
main()
