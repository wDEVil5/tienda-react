-- AlterTable
ALTER TABLE "banners" ADD COLUMN     "estilo" VARCHAR(20) NOT NULL DEFAULT 'imagen',
ADD COLUMN     "etiqueta" VARCHAR(60),
ADD COLUMN     "texto_boton" VARCHAR(40),
ADD COLUMN     "descuento" INTEGER;
