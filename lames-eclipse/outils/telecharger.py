import hashlib,urllib.parse,sys,subprocess,concurrent.futures as cf,os
def url(n):
    n=n.replace(' ','_'); n=n[0].upper()+n[1:]; h=hashlib.md5(n.encode()).hexdigest()
    return f'https://static.wikia.nocookie.net/roblox-blox-piece/images/{h[0]}/{h[:2]}/{urllib.parse.quote(n)}/revision/latest'
def prend(n):
    o='img/'+n.replace(' ','_').replace('/','_'); r=subprocess.run(['curl','-s','-m','40','-o',o,'-w','%{http_code} %{size_download} %{content_type}',url(n)],capture_output=True,text=True).stdout
    if not r.startswith('200'):
        if os.path.exists(o): os.remove(o)
    return r+' '+n
if __name__=='__main__':
    os.makedirs('img',exist_ok=True)
    with cf.ThreadPoolExecutor(4) as ex:
        for r in ex.map(prend,[l.strip() for l in sys.stdin if l.strip()]): print(r)
