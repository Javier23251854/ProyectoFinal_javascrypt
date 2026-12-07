import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { cleanup, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import App from "../App";
import type { Alojamiento } from "../models/alojamiento";

const publicacionesIniciales: Alojamiento[] = [
  {
    id: "publicacion-1",
    titulo: "Habitación individual amoblada",
    tipo: "Habitación",
    precio: 650,
    departamento: "Lima",
    provincia: "Lima",
    distrito: "San Miguel",
    imagen: "/uploads/habitacion-1.avif",
    imagenes: [
      "/uploads/habitacion-1.avif",
      "/uploads/habitacion-2.avif",
      "/uploads/habitacion-3.avif"
    ],
    descripcion: "Habitación amoblada.",
    fecha: "2026-11-30",
    activo: true
  },
  {
    id: "publicacion-2",
    titulo: "Cuarto matrimonial en Miraflores",
    tipo: "Habitación",
    precio: 900,
    departamento: "Lima",
    provincia: "Lima",
    distrito: "Miraflores",
    imagen: "/uploads/miraflores.avif",
    imagenes: ["/uploads/miraflores.avif"],
    descripcion: "Cuarto matrimonial.",
    fecha: "2026-11-29",
    activo: false
  }
];

let publicacionesServidor: Alojamiento[];
let solicitudes: Array<{ url: string; metodo: string; cuerpo?: unknown }>;

const respuestaJson = (datos: unknown, status = 200) =>
  new Response(JSON.stringify(datos), {
    status,
    headers: { "Content-Type": "application/json" }
  });

beforeEach(() => {
  publicacionesServidor = structuredClone(publicacionesIniciales);
  solicitudes = [];

  vi.stubGlobal(
    "fetch",
    vi.fn(async (entrada: RequestInfo | URL, opciones: RequestInit = {}) => {
      const url = String(entrada);
      const metodo = opciones.method ?? "GET";
      const cuerpo = opciones.body ? JSON.parse(String(opciones.body)) : undefined;

      solicitudes.push({ url, metodo, cuerpo });

      if (url === "/api/auth/sesion" && metodo === "GET") {
        return respuestaJson({ usuario: null });
      }

      if (url === "/api/alojamientos/mios" && metodo === "GET") {
        return respuestaJson(publicacionesServidor);
      }

      const coincidencia = url.match(/^\/api\/alojamientos\/([^/?]+)$/);

      if (coincidencia) {
        const id = decodeURIComponent(coincidencia[1]);
        const indice = publicacionesServidor.findIndex(item => item.id === id);

        if (indice === -1) {
          return respuestaJson({ mensaje: "Publicación no encontrada." }, 404);
        }

        if (metodo === "PATCH") {
          publicacionesServidor[indice] = {
            ...publicacionesServidor[indice],
            ...cuerpo
          };

          return respuestaJson(publicacionesServidor[indice]);
        }

        if (metodo === "DELETE") {
          publicacionesServidor.splice(indice, 1);
          return new Response(null, { status: 204 });
        }
      }

      return respuestaJson({ mensaje: "Ruta no disponible." }, 404);
    })
  );
});

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

const abrirPagina = async () => {
  const usuario = userEvent.setup();
  render(<App />);
  await screen.findByRole("heading", {
    name: "Administrar publicaciones",
    level: 1
  });
  return usuario;
};

const tarjeta = (titulo: string) =>
  screen.getByRole("heading", { name: titulo }).closest("article") as HTMLElement;

describe("Administrar publicaciones conectada con Express", () => {
  it("consulta las publicaciones propias y muestra sus datos", async () => {
    await abrirPagina();

    expect(screen.getByTestId("total")).toHaveTextContent("2");
    expect(screen.getByTestId("activas")).toHaveTextContent("1");
    expect(screen.getByTestId("desactivadas")).toHaveTextContent("1");

    const t = tarjeta("Habitación individual amoblada");

    expect(within(t).getByText(/650/)).toBeInTheDocument();
    expect(within(t).getByText(/San Miguel, Lima, Lima/)).toBeInTheDocument();
    expect(
      within(t).getByRole("img", {
        name: "Habitación individual amoblada"
      })
    ).toHaveAttribute("src", "/uploads/habitacion-1.avif");

    const solicitudPublicaciones = solicitudes.find(
      solicitud => solicitud.url === "/api/alojamientos/mios"
    );

    expect(solicitudPublicaciones?.url).toBe("/api/alojamientos/mios");
    expect(solicitudPublicaciones?.metodo).toBe("GET");
  });

  it("busca publicaciones por texto y filtra por estado", async () => {
    const usuario = await abrirPagina();

    await usuario.type(
      screen.getByLabelText("Buscar publicaciones"),
      "Miraflores"
    );

    expect(screen.getAllByRole("article")).toHaveLength(1);
    expect(screen.getByText("Cuarto matrimonial en Miraflores")).toBeInTheDocument();

    await usuario.clear(screen.getByLabelText("Buscar publicaciones"));
    await usuario.selectOptions(
      screen.getByLabelText("Filtrar por estado"),
      "desactivadas"
    );

    expect(screen.getAllByRole("article")).toHaveLength(1);

    await usuario.type(
      screen.getByLabelText("Buscar publicaciones"),
      "zzzz"
    );

    expect(
      screen.getByText(/No hay publicaciones que coincidan/)
    ).toBeInTheDocument();
  });

  it("abre el detalle y permite cambiar de imagen", async () => {
    const usuario = await abrirPagina();

    await usuario.click(
      within(tarjeta("Habitación individual amoblada")).getByRole("button", {
        name: "Ver"
      })
    );

    const dialogo = screen.getByRole("dialog", {
      name: "Detalle de la publicación"
    });

    expect(
      within(dialogo).getByRole("img", { name: /foto 1 de 3/ })
    ).toBeInTheDocument();

    await usuario.click(
      within(dialogo).getByRole("button", { name: "Ver foto 2" })
    );

    expect(
      within(dialogo).getByRole("img", { name: /foto 2 de 3/ })
    ).toBeInTheDocument();

    await usuario.keyboard("{Escape}");
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  });

  it("valida el formulario y no envía cambios inválidos", async () => {
    const usuario = await abrirPagina();

    await usuario.click(
      within(tarjeta("Habitación individual amoblada")).getByRole("button", {
        name: "Editar"
      })
    );

    const dialogo = screen.getByRole("dialog", {
      name: "Editar publicación"
    });

    await usuario.clear(within(dialogo).getByLabelText("Título"));
    await usuario.type(within(dialogo).getByLabelText("Título"), "abc");
    await usuario.clear(
      within(dialogo).getByLabelText("Precio mensual (S/)")
    );
    await usuario.clear(within(dialogo).getByLabelText("Distrito"));
    await usuario.click(
      within(dialogo).getByRole("button", { name: "Guardar cambios" })
    );

    expect(
      within(dialogo).getByText("El título debe tener al menos 5 caracteres.")
    ).toBeInTheDocument();
    expect(
      within(dialogo).getByText("Ingresa un precio mayor a 0.")
    ).toBeInTheDocument();
    expect(
      within(dialogo).getByText("Campo obligatorio.")
    ).toBeInTheDocument();

    expect(
      solicitudes.filter(item => item.metodo === "PATCH")
    ).toHaveLength(0);
  });

  it("envía los cambios mediante PATCH y actualiza la publicación", async () => {
    const usuario = await abrirPagina();

    await usuario.click(
      within(tarjeta("Habitación individual amoblada")).getByRole("button", {
        name: "Editar"
      })
    );

    const dialogo = screen.getByRole("dialog", {
      name: "Editar publicación"
    });

    await usuario.clear(within(dialogo).getByLabelText("Título"));
    await usuario.type(
      within(dialogo).getByLabelText("Título"),
      "Cuarto renovado en San Miguel"
    );

    await usuario.clear(
      within(dialogo).getByLabelText("Precio mensual (S/)")
    );
    await usuario.type(
      within(dialogo).getByLabelText("Precio mensual (S/)"),
      "700"
    );

    await usuario.click(
      within(dialogo).getByRole("button", { name: "Guardar cambios" })
    );

    expect(
      await screen.findByText("Publicación actualizada correctamente.")
    ).toBeInTheDocument();

    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();

    const t = tarjeta("Cuarto renovado en San Miguel");
    expect(within(t).getByText(/700/)).toBeInTheDocument();

    const actualizacion = solicitudes.find(item => item.metodo === "PATCH");
    expect(actualizacion?.url).toBe("/api/alojamientos/publicacion-1");
    expect(actualizacion?.cuerpo).toMatchObject({
      titulo: "Cuarto renovado en San Miguel",
      precio: 700
    });
  });

  it("permite quitar imágenes pero exige conservar al menos una", async () => {
    const usuario = await abrirPagina();

    await usuario.click(
      within(tarjeta("Habitación individual amoblada")).getByRole("button", {
        name: "Editar"
      })
    );

    const dialogo = screen.getByRole("dialog", {
      name: "Editar publicación"
    });

    await usuario.click(
      within(dialogo).getByRole("button", { name: "Quitar imagen 3" })
    );
    await usuario.click(
      within(dialogo).getByRole("button", { name: "Quitar imagen 2" })
    );

    expect(within(dialogo).getByText("Imágenes (1)")).toBeInTheDocument();

    await usuario.click(
      within(dialogo).getByRole("button", { name: "Quitar imagen 1" })
    );
    await usuario.click(
      within(dialogo).getByRole("button", { name: "Guardar cambios" })
    );

    expect(
      within(dialogo).getByText(
        "La publicación debe conservar al menos una imagen."
      )
    ).toBeInTheDocument();

    expect(
      solicitudes.filter(item => item.metodo === "PATCH")
    ).toHaveLength(0);
  });

  it("cambia el estado de la publicación mediante PATCH", async () => {
    const usuario = await abrirPagina();

    await usuario.click(
      within(tarjeta("Habitación individual amoblada")).getByRole("button", {
        name: "Desactivar"
      })
    );

    expect(await screen.findByText("Publicación desactivada.")).toBeInTheDocument();
    expect(screen.getByTestId("desactivadas")).toHaveTextContent("2");

    await usuario.click(
      within(tarjeta("Habitación individual amoblada")).getByRole("button", {
        name: "Activar"
      })
    );

    expect(await screen.findByText("Publicación activada.")).toBeInTheDocument();
    expect(screen.getByTestId("desactivadas")).toHaveTextContent("1");

    const cambiosEstado = solicitudes.filter(item => item.metodo === "PATCH");
    expect(cambiosEstado).toHaveLength(2);
    expect(cambiosEstado[0].cuerpo).toMatchObject({ activo: false });
    expect(cambiosEstado[1].cuerpo).toMatchObject({ activo: true });
  });

  it("solicita confirmación y elimina mediante DELETE", async () => {
    const usuario = await abrirPagina();

    await usuario.click(
      within(tarjeta("Habitación individual amoblada")).getByRole("button", {
        name: "Eliminar"
      })
    );

    const dialogo = screen.getByRole("dialog", {
      name: "Eliminar publicación"
    });

    await usuario.click(
      within(dialogo).getByRole("button", { name: "Cancelar" })
    );

    expect(screen.getByTestId("total")).toHaveTextContent("2");
    expect(solicitudes.filter(item => item.metodo === "DELETE")).toHaveLength(0);

    await usuario.click(
      within(tarjeta("Habitación individual amoblada")).getByRole("button", {
        name: "Eliminar"
      })
    );

    await usuario.click(
      screen.getByRole("button", { name: "Sí, eliminar" })
    );

    expect(await screen.findByText("Publicación eliminada.")).toBeInTheDocument();
    expect(screen.getByTestId("total")).toHaveTextContent("1");
    expect(
      screen.queryByText("Habitación individual amoblada")
    ).not.toBeInTheDocument();

    expect(solicitudes.some(item =>
      item.url === "/api/alojamientos/publicacion-1" &&
      item.metodo === "DELETE"
    )).toBe(true);
  });

  it("vuelve a consultar al servidor cuando se monta nuevamente", async () => {
    await abrirPagina();

    expect(screen.getByTestId("total")).toHaveTextContent("2");

    cleanup();
    await abrirPagina();

    expect(screen.getByTestId("total")).toHaveTextContent("2");
    expect(
      solicitudes.filter(item =>
        item.url === "/api/alojamientos/mios" && item.metodo === "GET"
      )
    ).toHaveLength(2);
  });
});
