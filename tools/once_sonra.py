from PIL import Image, ImageDraw, ImageFont
A=['ziraat','vakif','cami','tcmb']; w,h=960,600; W=Image.new('RGB',(w*2+8,(h+8)*len(A)),'white'); d=ImageDraw.Draw(W); f=ImageFont.truetype('/System/Library/Fonts/Supplemental/Arial Bold.ttf',26)
for i,a in enumerate(A):
    for j,(k,t) in enumerate((('arsiv/ekran-v1','ÖNCE'),('docs/ekran','SONRA'))):
        x,y=j*(w+8),i*(h+8); W.paste(Image.open(f'{k}/{a}.jpg').convert('RGB').resize((w,h)),(x,y)); d.rectangle((x+w-130,y+14,x+w-14,y+54),fill='black'); d.text((x+w-120,y+19),t,font=f,fill='white')
W.save('docs/once-sonra.jpg',quality=86)
