"""
Actualiza la DB con el contenido oficial extraído de los 5 Word docs:
- Bio del artista (versión completa)
- Descripciones de colecciones (texto oficial de Gerardo)
- Crea Caracas Love Art (nueva colección que no existía)
- Renombra "juguetes-para-adultos" → "pop-street"
- Renombra "artistic-evolution" → "Abstracta"
- Agrega 5 exhibiciones destacadas
"""
import os
import requests
import sys

def load_env(path):
    if not os.path.isfile(path):
        return {}
    out = {}
    for line in open(path, encoding="utf-8"):
        line = line.strip()
        if not line or line.startswith("#") or "=" not in line:
            continue
        k, v = line.split("=", 1)
        out[k] = v.strip().strip('"').strip("'")
    return out

env = load_env(".env.production.local")
SUPABASE_URL = env.get("NEXT_PUBLIC_SUPABASE_URL")
KEY = env.get("SUPABASE_SERVICE_ROLE_KEY")
if not SUPABASE_URL or not KEY:
    print("Missing env vars")
    sys.exit(1)

H = {"apikey": KEY, "Authorization": f"Bearer {KEY}"}
HJ = {**H, "Content-Type": "application/json", "Prefer": "return=minimal"}

# ---------- BIO ARTISTA ----------
bio_es = """Artista plástico contemporáneo nacido el 03 de septiembre de 1993 en Maracay, Venezuela. Se mudó a Caracas a temprana edad. Egresado de la Escuela de Arte y Diseño de Altos de Chavón en República Dominicana, sede principal en Latinoamérica de Parsons School of Design de New York.

Su estilo es una fusión entre lo clásico y lo moderno: combina técnicas como la xilografía a papel con el stencil, entre muchas otras. En sus obras se aprecia la presencia de colores, líneas, lo abstracto y las piezas intervenidas, así como su inspiración en el Street Art, Pop Art, Neo Pop, el arte figurativo y el abstracto. Ha construido su estilo propio a lo largo de ocho años de carrera continuos que lo han convertido en un perfeccionista de sus técnicas.

A los 13 años comenzó a explorar el arte callejero en Guarenas y Caracas, donde recorrió ambas ciudades pintando grafitis durante festivales y travesías urbanas. Tras terminar el colegio trabajó como asesor en un retail de moda mientras seguía pintando como hobby; cuando los encargos comenzaron a ser suficientemente rentables, abandonó el trabajo y se dedicó de lleno a su pasión.

Goza de amplia aceptación y reconocimiento en Venezuela y alrededor del mundo. Sus obras se han expuesto en subastas y galerías como Vitrinarte y a través de la colección Penguin Endless Love se ha presentado en Estados Unidos, México, Francia y España.

«Mi sueño es que mi trabajo sea reconocido a través del tiempo, que tener una pieza mía sea sinónimo de lujo, pero también de conocimiento, diversión, movimiento y prestigio.»"""

bio_en = """Contemporary plastic artist born September 3, 1993 in Maracay, Venezuela; raised in Caracas. Graduated from the School of Art and Design of Altos de Chavón in Dominican Republic, Latin America's main campus of Parsons School of Design (New York).

His style is a fusion of classical and modern: he combines techniques such as paper woodblock and stencil, among many others. His work shows color, lines, abstraction and intervened pieces, with inspiration in Street Art, Pop Art, Neo Pop, figurative and abstract art. He has built his signature across eight continuous years — a perfectionist of his techniques.

At 13 he began exploring street art in Guarenas and Caracas, painting graffiti through festivals and urban journeys. After school he worked as a fashion-retail consultant while painting on the side; once commissions became profitable enough he quit the job and dedicated himself fully to his passion.

His work is widely recognized in Venezuela and around the world. Pieces have been shown in auctions and galleries such as Vitrinarte; through the Penguin Endless Love collection he has presented in the United States, Mexico, France and Spain.

«My dream is for my work to be recognized across time — that owning a piece of mine becomes synonymous with luxury, but also with knowledge, fun, movement and prestige.»"""

r = requests.patch(
    f"{SUPABASE_URL}/rest/v1/artists?slug=eq.gerardo-campos",
    headers=HJ,
    json={
        "bio_es": bio_es,
        "bio_en": bio_en,
        "tagline_es": "Creando para el futuro — NO FAKE ART",
        "tagline_en": "Creating for the future — NO FAKE ART",
    },
)
print(f"BIO artist: {r.status_code}")

# Get artist_id
ar = requests.get(f"{SUPABASE_URL}/rest/v1/artists?slug=eq.gerardo-campos&select=id", headers=H)
artist_id = ar.json()[0]["id"]
print(f"artist_id: {artist_id}")

# ---------- COLECCIONES — actualizar descripciones oficiales ----------
collections_updates = [
    ("icon-pop", {
        "description_es": "Una línea basada en personajes con los que Gerardo Campos ha ido conectando a través del tiempo y le han servido de inspiración por sus legados, historias y la forma en que impactaron el mundo. Empezó con figuras femeninas — Frida Kahlo, Audrey Hepburn, Marilyn Monroe — y luego incorporó rostros como Salvador Dalí, Jean-Michel Basquiat, Andy Warhol, Francisco de Miranda, Albert Einstein, Karl Lagerfeld, René Magritte, Kurt Cobain, Jimi Hendrix.",
        "description_en": "A line based on figures Gerardo Campos has connected with over time — icons whose legacies, stories and impact on the world inspire his work. It began with female figures — Frida Kahlo, Audrey Hepburn, Marilyn Monroe — and grew to include Salvador Dalí, Jean-Michel Basquiat, Andy Warhol, Francisco de Miranda, Albert Einstein, Karl Lagerfeld, René Magritte, Kurt Cobain, Jimi Hendrix.",
    }),
    ("artistic-evolution", {
        "name_es": "Abstracta",
        "name_en": "Abstracta",
        "slug": "abstracta",
        "description_es": "Piezas donde Gerardo Campos le da protagonismo a su línea y estilo. «Plasmo esas formas libres y fluidas en su máxima expresión.» Son obras que lo mantienen en una constante investigación y exploración — un proceso dinámico y progresivo donde su estilo evoluciona y cambia con el tiempo.",
        "description_en": "Pieces where Gerardo Campos gives the spotlight to his line and signature style. «I express those free, flowing forms at their peak.» Works that keep him in constant investigation and exploration — a dynamic, progressive process where his style evolves over time.",
    }),
    ("juguetes-para-adultos", {
        "name_es": "Pop & Street",
        "name_en": "Pop & Street",
        "slug": "pop-street",
        "description_es": "El collage es su aliado principal. Esta colección permite al artista unir y fusionar elementos diversos hasta construir nuevas imágenes. «Tomo técnicas propias del arte urbano para la intervención, pero al mismo tiempo adopto imágenes referenciales de la moda, la música, la arquitectura, lo urbano, el teatro e incluso de lo incoherente.» Los protagonistas son símbolos e imágenes propios de la cultura pop y urbana presentes en nuestro inconsciente colectivo.",
        "description_en": "Collage is the main ally. This collection lets the artist unite and fuse diverse elements until constructing new images. «I take techniques native to urban art for intervention, but I also adopt referential images from fashion, music, architecture, the urban, theatre and even the incoherent.» The protagonists are pop and urban symbols present in our collective unconscious.",
    }),
    ("penguin-endless-love", {
        "description_es": "Almas que se reconocen y se unen. Del ritual del pingüino emperador — entregar la piedra perfecta como pacto de unión — nace una colección escultórica que celebra el amor eterno. Cada Penguin es esa piedra: un objeto que se entrega, que se recibe, que permanece. No se compra: se elige.",
        "description_en": "Souls that recognize and unite. From the emperor penguin's ritual — offering the perfect stone as a pact of union — comes a sculptural collection that celebrates endless love. Each Penguin is that stone: an object that is given, received, that stays. It isn't bought — it's chosen.",
    }),
]

for slug, data in collections_updates:
    r = requests.patch(
        f"{SUPABASE_URL}/rest/v1/collections?slug=eq.{slug}",
        headers=HJ,
        json=data,
    )
    print(f"  PATCH {slug}: {r.status_code}")

# ---------- CREAR CARACAS LOVE ART ----------
exists = requests.get(
    f"{SUPABASE_URL}/rest/v1/collections?slug=eq.caracas-love-art&select=id",
    headers=H,
).json()
if not exists:
    new_coll = {
        "artist_id": artist_id,
        "slug": "caracas-love-art",
        "name_es": "Caracas Love Art",
        "name_en": "Caracas Love Art",
        "description_es": "Una reinterpretación de los principales íconos arquitectónicos de Caracas. «Es la manera que encontré para recordar y homenajear esos años dorados de la ciudad entre los 70 y los 80, en donde éramos una capital insigne para el resto del continente.» Un viaje al pasado con un mensaje positivo y esperanzador — reconocer que tenemos el potencial para volver a estar allí, e incluso ser mejor.",
        "description_en": "A reinterpretation of the main architectural icons of Caracas. «It's the way I found to remember and honor the city's golden years between the 70s and 80s, when we were a flagship capital for the rest of the continent.» A journey to the past with a positive, hopeful message — recognizing we have the potential to return there, and even be better.",
        "cover_image_url": "https://gerardo-campos-estudio.vercel.app/brand/gerardo-campos/instagram/HD-01.webp",
        "is_published": True,
    }
    r = requests.post(f"{SUPABASE_URL}/rest/v1/collections", headers=HJ, json=new_coll)
    print(f"  CREATE caracas-love-art: {r.status_code}")
else:
    print(f"  caracas-love-art: existe")

# ---------- EXHIBITIONS ----------
exhibitions = [
    {"title_es": "Miami Art Basel", "title_en": "Miami Art Basel", "venue": "Miami Beach Convention Center", "city": "Miami", "country": "USA", "year": 2024, "type": "exhibition"},
    {"title_es": "Miami River Art Fair", "title_en": "Miami River Art Fair", "venue": "Miami River", "city": "Miami", "country": "USA", "year": 2024, "type": "exhibition"},
    {"title_es": "The Artistic Connection", "title_en": "The Artistic Connection", "venue": "Caracas", "city": "Caracas", "country": "Venezuela", "year": 2023, "type": "exhibition"},
    {"title_es": "Spectrum Miami", "title_en": "Spectrum Miami", "venue": "Spectrum", "city": "Miami", "country": "USA", "year": 2024, "type": "exhibition"},
    {"title_es": "Red Dot Miami", "title_en": "Red Dot Miami", "venue": "Red Dot", "city": "Miami", "country": "USA", "year": 2023, "type": "exhibition"},
]
for ex in exhibitions:
    ex["artist_id"] = artist_id
    title = ex["title_es"]
    er = requests.get(
        f"{SUPABASE_URL}/rest/v1/exhibitions",
        headers=H,
        params={"title_es": f"eq.{title}", "select": "id"},
    )
    if er.json():
        print(f"  EXH exists: {title}")
    else:
        r = requests.post(f"{SUPABASE_URL}/rest/v1/exhibitions", headers=HJ, json=ex)
        print(f"  CREATE EXH {title}: {r.status_code} {r.text[:100] if r.status_code >= 400 else ''}")

print("\nDONE")
