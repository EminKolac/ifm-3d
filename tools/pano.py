import sys; from PIL import Image
C=sys.argv[1]; n=sys.argv[2:]; W=Image.new('RGB',(1520,((len(n)+1)//2)*572))
for k,i in enumerate(n): W.paste(Image.open(f'{C}/{i}.jpg').convert('RGB').resize((757,568)),(k%2*763,k//2*572))
W.save(C+'/p.jpg',quality=87)
