# Run once before going live:  python set-domain.py https://your-domain.com
import sys,re
d=sys.argv[1].rstrip('/');pages=['index','products','services','about','contact','menu']
for n in pages:
    f=n+'.html';u=d+'/'+('' if n=='index' else f)
    s=open(f,encoding='utf-8').read()
    s=re.sub(r'<link rel="canonical"[^>]*>|<meta property="og:url"[^>]*>','',s)
    s=re.sub(r'(property="og:image" content=")[^"]*',lambda m:m[1]+d+'/images/logo.png',s)
    s=s.replace('</head>',f'<link rel="canonical" href="{u}"><meta property="og:url" content="{u}"></head>',1)
    open(f,'w',encoding='utf-8').write(s)
urls=''.join(f"<url><loc>{d}/{'' if n=='index' else n+'.html'}</loc></url>" for n in pages)
open('sitemap.xml','w').write('<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">'+urls+'</urlset>')
open('robots.txt','w').write(f'User-agent: *\nDisallow: /admin/\nSitemap: {d}/sitemap.xml\n')
