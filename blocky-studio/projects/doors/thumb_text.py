from PIL import Image,ImageDraw,ImageFont
im=Image.open('out/thumb_A.png').convert('RGB'); W,H=im.size
def line(t,y,size,fill,ang):
    f=ImageFont.truetype('public/fonts/Poppins-Bold.ttf',size); L=Image.new('RGBA',(W,H)); d=ImageDraw.Draw(L)
    d.text((W/2+8,y+16),t,font=f,anchor='mm',fill=(20,12,30,255),stroke_width=30,stroke_fill=(20,12,30,255))
    d.text((W/2,y),t,font=f,anchor='mm',fill=fill,stroke_width=22,stroke_fill=(20,12,30,255))
    L=L.rotate(ang,Image.BICUBIC,center=(W/2,y)); im.paste(L,(0,0),L)
line('WRONG',1235,250,'#ffffff',3); line('DOOR!',1470,280,'#ffd21f',3)
im.save('out/doors_thumbnail.png'); im.save('out/doors_thumbnail.jpg',quality=93,subsampling=0)
