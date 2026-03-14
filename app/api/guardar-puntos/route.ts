import { NextResponse } from "next/server";
import { promises as fs } from "fs";
import path from "path";

export async function POST(req: Request) {
  try {
    const { alumno, texto, puntos, insulto } = await req.json();

    // Ruta al archivo donde guardamos los datos
    const filePath = path.join(process.cwd(), "data", "katia-registro.json");

    // Leer archivo actual
    const contenido = await fs.readFile(filePath, "utf8");
    const registros = JSON.parse(contenido);

    // Crear nuevo registro
    const nuevoRegistro = {
      alumno,
      texto,
      puntos,
      insulto,
      fecha: new Date().toISOString()
    };

    // Añadirlo al array
    registros.push(nuevoRegistro);

    // Guardar archivo actualizado
    await fs.writeFile(filePath, JSON.stringify(registros, null, 2));

    return NextResponse.json({ ok: true, registro: nuevoRegistro });

  } catch (error) {
    return NextResponse.json(
      { error: "Error guardando datos" },
      { status: 500 }
    );
  }
}
