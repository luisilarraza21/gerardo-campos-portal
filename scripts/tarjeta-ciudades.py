"""
Reescribe el bloque de contacto del anverso de la tarjeta (turquesa y oscura):
agrega Argentina y deja solo el Instagram oficial. Usa Satoshi, el mismo diseño
y las mismas posiciones; el resto de la imagen no se toca.

Correr desde la raíz del repo, una sola vez por cambio de datos.
"""
from PIL import Image, ImageDraw, ImageFont

DIR = "public/brand/gerardo-campos/papeleria"
FONT = "public/brand/gerardo-campos/fonts/Satoshi-Regular.ttf"

LINES = [
    "@gerardoecampos",
    "+58 (424) 137 77 76 | +1 (645) 214 27 83",
    "Gerardocampos.estudio@gmail.com",
    "Caracas / Miami / Argentina",
]
LEFT = 59
CENTERS = [522, 552, 582, 612]  # centro vertical de cada renglón
BOX = (40, 470, 570, 640)  # área del bloque original (no toca el patrón)
EMAIL_WIDTH = 409  # ancho del email en el original, para calibrar el cuerpo

size = min(
    range(16, 40),
    key=lambda s: abs(ImageFont.truetype(FONT, s).getlength(LINES[2]) - EMAIL_WIDTH),
)
font = ImageFont.truetype(FONT, size)

for name in ("tarjeta-01-turquesa.jpg", "tarjeta-01.jpg"):
    path = f"{DIR}/{name}"
    img = Image.open(path).convert("RGB")
    background = img.getpixel((20, 400))
    draw = ImageDraw.Draw(img)
    draw.rectangle(BOX, fill=background)
    for text, y in zip(LINES, CENTERS):
        draw.text((LEFT, y), text, font=font, fill=(244, 245, 240), anchor="lm")
    img.save(path, format="JPEG", quality=95)
    print(name, img.size, "font", size)
