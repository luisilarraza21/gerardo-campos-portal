/**
 * Certificado — versión PDF real (server-side, @react-pdf/renderer).
 * Réplica del diseño de components/public/certificate-card.tsx en el
 * lenguaje de estilos de react-pdf (no es HTML/CSS). Usa las mismas fuentes
 * de marca que la web (Anton + Satoshi), registradas desde los archivos
 * estáticos ya self-hosted en /public/brand/gerardo-campos/fonts/ — no las
 * fuentes base del PDF (Helvetica), que se veían genéricas/fuera de marca.
 */
import path from "node:path";
import { Document, Page, View, Text, Image, StyleSheet, Font } from "@react-pdf/renderer";

const MINT = "#CCF0EE";
const INK = "#101820";

// Las fuentes se leen del disco de la función (no por HTTP a nuestro propio
// dominio) — un fetch a sí misma desde dentro de la función serverless es
// una condición de carrera real: a veces la resuelve a tiempo, a veces no,
// y cuando falla react-pdf no muestra ningún error, simplemente omite todo
// el texto que usaba esa fuente (bug reportado: el título Anton aparecía
// pero todos los campos/texto legal en Satoshi desaparecían). Estos archivos
// se incluyen explícitamente en el bundle vía outputFileTracingIncludes en
// next.config.ts (igual que se hizo para pdfkit).
const FONTS_DIR = path.join(process.cwd(), "public", "brand", "gerardo-campos", "fonts");

Font.register({
  family: "Anton",
  src: path.join(FONTS_DIR, "Anton-Regular.ttf"),
});

// Instancias ESTÁTICAS de Satoshi (generadas con fonttools desde el .woff2
// variable que ya usa la web — no la fuente variable en sí). Las fuentes
// variables embebidas en PDF son notoriamente inconsistentes entre
// visores: Chrome/PDF.js las renderiza bien, pero otros visores (Adobe,
// visores nativos de Windows/Mac) pueden no mostrar ningún glifo con
// ciertas instancias — bug reportado: el certificado se veía "sin letras"
// para el usuario pese a que el archivo, abierto en otro visor, se veía
// completo. Una fuente estática de verdad no tiene ese riesgo.
Font.register({
  family: "Satoshi",
  fonts: [
    { src: path.join(FONTS_DIR, "Satoshi-Regular.ttf"), fontWeight: 400 },
    { src: path.join(FONTS_DIR, "Satoshi-Medium.ttf"), fontWeight: 500 },
    { src: path.join(FONTS_DIR, "Satoshi-Bold.ttf"), fontWeight: 700 },
  ],
});

// Evita que react-pdf parta palabras largas (IDs, URLs) en sílabas al cortar línea.
Font.registerHyphenationCallback((word) => [word]);

// La fuente Satoshi (variable) resuelve mal las ligaduras "fi"/"fl"/"ff" —
// el glifo de la ligadura no existe en la instancia por defecto y en vez de
// caer a las letras sueltas, PDFKit las omite del todo (bug reportado:
// "certifica" -> "certifca", "firma" -> "frma", "oficial" -> "ofcial").
// Se inserta un ZWNJ (invisible) entre esas letras para forzar a que se
// dibujen sueltas en vez de como ligadura.
function breakLigatures(text: string): string {
  return text.replace(/f(?=[fil])/gi, "f‌");
}

const styles = StyleSheet.create({
  page: {
    backgroundColor: INK,
  },
  // Las 3 capas (fondo plano -> cinta -> contenido) se superponen exactas,
  // una encima de otra, con el mismo split de columnas. En la web la cinta
  // se ve DETRÁS de los bloques de texto gracias a backdrop-blur (fondo
  // semitransparente + desenfoque) — react-pdf no soporta blur, así que un
  // panel opaco encima de la cinta se veía como un corte duro en plena
  // curva (bug real, reportado). Se resuelve al revés: la cinta se pinta
  // con opacidad baja (wash sutil) y el contenido va DIRECTO encima, sin
  // panel propio — nada tapa la cinta, no hay cortes.
  fill: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    flexDirection: "row",
  },
  imageColBg: {
    width: 260,
    backgroundColor: MINT,
  },
  dataColBg: {
    flex: 1,
    backgroundColor: MINT,
  },
  ribbon: {
    width: "100%",
    height: "100%",
    opacity: 0.45,
  },
  imageCol: {
    width: 260,
    alignItems: "center",
    justifyContent: "center",
    padding: 16,
  },
  image: {
    maxWidth: "100%",
    maxHeight: "100%",
    objectFit: "contain",
  },
  dataCol: {
    flex: 1,
    padding: 28,
    justifyContent: "space-between",
  },
  headerRow: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 10,
  },
  headerLogo: {
    width: 14,
    height: 14,
    marginRight: 6,
  },
  headerText: {
    fontSize: 7,
    fontFamily: "Satoshi",
    fontWeight: 700,
    letterSpacing: 1,
    color: INK,
    opacity: 0.7,
    textTransform: "uppercase",
  },
  title: {
    fontSize: 26,
    fontFamily: "Anton",
    color: INK,
    textTransform: "uppercase",
    marginBottom: 10,
  },
  fichaBlock: {
    borderTopWidth: 0.75,
    borderTopColor: INK,
    borderTopStyle: "solid",
    paddingTop: 8,
    marginBottom: 10,
  },
  row: {
    flexDirection: "row",
    marginBottom: 8,
  },
  label: {
    width: 130,
    fontSize: 7,
    fontFamily: "Satoshi",
    fontWeight: 700,
    color: INK,
    textTransform: "uppercase",
  },
  value: {
    flex: 1,
    fontSize: 8,
    fontFamily: "Satoshi",
    fontWeight: 500,
    color: INK,
  },
  legal: {
    fontSize: 8,
    fontFamily: "Satoshi",
    fontWeight: 500,
    color: INK,
    lineHeight: 1.4,
  },
  bottomRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-end",
    marginTop: 14,
  },
  qr: {
    width: 62,
    height: 62,
  },
  signature: {
    width: 120,
    height: 53,
  },
  disclaimer: {
    fontSize: 7.5,
    fontFamily: "Satoshi",
    fontWeight: 500,
    color: INK,
    opacity: 0.75,
    lineHeight: 1.4,
    marginTop: 10,
  },
});

export type CertificatePdfProps = {
  title: string;
  registryId: string | null;
  collectionLabel: string;
  year: number;
  technique: string | null;
  dimensionsLabel: string | null;
  editionLabel: string;
  issuedDateLabel: string | null;
  place: string;
  imageUrl: string | null;
  qrDataUrl: string | null;
  legalText: string;
  disclaimerText: string;
  ribbonUrl: string;
  signatureUrl: string;
  logoUrl: string;
};

export function CertificateDocument({
  title,
  registryId,
  collectionLabel,
  year,
  technique,
  dimensionsLabel,
  editionLabel,
  issuedDateLabel,
  place,
  imageUrl,
  qrDataUrl,
  legalText,
  disclaimerText,
  ribbonUrl,
  signatureUrl,
  logoUrl,
}: CertificatePdfProps) {
  const fields: Array<[string, string]> = [];
  if (registryId) fields.push(["ID de registro", registryId]);
  fields.push(["Colección / Clasificación", collectionLabel]);
  fields.push(["Año de creación", String(year)]);
  if (technique) fields.push(["Técnica y soporte", technique]);
  if (dimensionsLabel) fields.push(["Dimensiones", dimensionsLabel]);
  fields.push(["Tipo de edición", editionLabel]);
  if (issuedDateLabel) fields.push(["Fecha de emisión", issuedDateLabel]);
  fields.push(["Lugar de emisión", place]);

  return (
    <Document>
      <Page size="A4" orientation="landscape" style={styles.page}>
        {/* Capa 1: fondos planos */}
        <View style={styles.fill}>
          <View style={styles.imageColBg} />
          <View style={styles.dataColBg} />
        </View>

        {/* Capa 2: cinta, por encima de los fondos */}
        <View style={styles.fill}>
          {/* eslint-disable-next-line jsx-a11y/alt-text -- react-pdf Image no usa alt */}
          <Image src={ribbonUrl} style={styles.ribbon} />
        </View>

        {/* Capa 3: contenido real, por encima de la cinta */}
        <View style={styles.fill}>
          <View style={styles.imageCol}>
            {imageUrl && (
              // eslint-disable-next-line jsx-a11y/alt-text
              <Image src={imageUrl} style={styles.image} />
            )}
          </View>

          <View style={styles.dataCol}>
            <View>
              <View style={styles.headerRow}>
                {/* eslint-disable-next-line jsx-a11y/alt-text */}
                <Image src={logoUrl} style={styles.headerLogo} />
                <Text style={styles.headerText}>
                  {breakLigatures("Gerardo Campos Estudio · Certificado de autenticidad")}
                </Text>
              </View>

              <Text style={styles.title}>{breakLigatures(title)}</Text>

              <View style={styles.fichaBlock}>
                {fields.map(([label, value]) => (
                  <View style={styles.row} key={label}>
                    <Text style={styles.label}>{breakLigatures(label)}</Text>
                    <Text style={styles.value}>{breakLigatures(value)}</Text>
                  </View>
                ))}
              </View>

              <Text style={styles.legal}>{breakLigatures(legalText)}</Text>
            </View>

            <View>
              <View style={styles.bottomRow}>
                {qrDataUrl && (
                  // eslint-disable-next-line jsx-a11y/alt-text
                  <Image src={qrDataUrl} style={styles.qr} />
                )}
                {/* eslint-disable-next-line jsx-a11y/alt-text */}
                <Image src={signatureUrl} style={styles.signature} />
              </View>
              <Text style={styles.disclaimer}>{breakLigatures(disclaimerText)}</Text>
            </View>
          </View>
        </View>
      </Page>
    </Document>
  );
}
