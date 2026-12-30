from PIL import Image,ImageDraw,ImageFont
D=(20,12,30)
im=Image.open('out/brand_banner.png').convert('RGB'); d=ImageDraw.Draw(im)
def t(s,y,z,c,w):
    f=ImageFont.truetype('public/fonts/Poppins-Bold.ttf',z)
    d.text((1028,y+6),s,font=f,anchor='mm',fill=D,stroke_width=w+3,stroke_fill=D); d.text((1024,y),s,font=f,anchor='mm',fill=c,stroke_width=w,stroke_fill=D)
t('WRONG DOOR',490,92,'#ffffff',10); t('STORIES',600,112,'#ffd21f',11); t('Every door is a new story',700,34,'#ffffff',6)
im.save('library/media/brand-banner.jpg',quality=93,subsampling=0)
Image.open('out/brand_avatar.png').convert('RGB').save('library/media/brand-avatar.jpg',quality=95,subsampling=0)
