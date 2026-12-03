import { cleanup, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import App from "../App";

// Espera a que termine la carga inicial de publicaciones
const abrirPagina = async () => {
  const usuario = userEvent.setup();
  render(<App />);
  await screen.findByRole("heading", { name: "Administrar publicaciones", level: 1 });
  return usuario;
};

const tarjeta = (titulo: string) =>
  screen.getByRole("heading", { name: titulo }).closest("article") as HTMLElement;

describe("Administrar publicaciones", () => {
  it("muestra los alojamientos con título, precio, ubicación e imagen", async () => {
    await abrirPagina();

    expect(screen.getByTestId("total")).toHaveTextContent("13");
    expect(screen.getByTestId("activas")).toHaveTextContent("11");
    expect(screen.getByTestId("desactivadas")).toHaveTextContent("2");

    const t = tarjeta("Habitación individual amoblada");
    expect(within(t).getByText(/650/)).toBeInTheDocument();
    expect(within(t).getByText(/San Miguel, Lima, Lima/)).toBeInTheDocument();
    expect(within(t).getByRole("img", { name: "Habitación individual amoblada" })).toHaveAttribute(
      "src",
      "/Imagenes/depto01-dormitorio-principal.avif"
    );
  });

  it("busca por texto y filtra por estado", async () => {
    const usuario = await abrirPagina();

    await usuario.type(screen.getByLabelText("Buscar publicaciones"), "Miraflores");
    expect(screen.getAllByRole("article")).toHaveLength(1);
    expect(screen.getByText("Cuarto matrimonial en Miraflores")).toBeInTheDocument();

    await usuario.clear(screen.getByLabelText("Buscar publicaciones"));
    await usuario.selectOptions(screen.getByLabelText("Filtrar por estado"), "desactivadas");
    expect(screen.getAllByRole("article")).toHaveLength(2);

    await usuario.type(screen.getByLabelText("Buscar publicaciones"), "zzzz");
    expect(screen.getByText(/No hay publicaciones que coincidan/)).toBeInTheDocument();
  });

  it("el botón Ver abre el detalle y permite cambiar de imagen", async () => {
    const usuario = await abrirPagina();

    await usuario.click(within(tarjeta("Habitación individual amoblada")).getByRole("button", { name: "Ver" }));
    const dialogo = screen.getByRole("dialog", { name: "Detalle de la publicación" });

    const principal = within(dialogo).getByRole("img", { name: /foto 1 de 3/ });
    expect(principal).toBeInTheDocument();

    await usuario.click(within(dialogo).getByRole("button", { name: "Ver foto 2" }));
    expect(within(dialogo).getByRole("img", { name: /foto 2 de 3/ })).toBeInTheDocument();

    await usuario.keyboard("{Escape}");
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  });

  it("el botón Editar valida el formulario y no guarda datos inválidos", async () => {
    const usuario = await abrirPagina();

    await usuario.click(within(tarjeta("Habitación individual amoblada")).getByRole("button", { name: "Editar" }));
    const dialogo = screen.getByRole("dialog", { name: "Editar publicación" });

    await usuario.clear(within(dialogo).getByLabelText("Título"));
    await usuario.type(within(dialogo).getByLabelText("Título"), "abc");
    await usuario.clear(within(dialogo).getByLabelText("Precio mensual (S/)"));
    await usuario.clear(within(dialogo).getByLabelText("Distrito"));
    await usuario.click(within(dialogo).getByRole("button", { name: "Guardar cambios" }));

    expect(within(dialogo).getByText("El título debe tener al menos 5 caracteres.")).toBeInTheDocument();
    expect(within(dialogo).getByText("Ingresa un precio mayor a 0.")).toBeInTheDocument();
    expect(within(dialogo).getByText("Campo obligatorio.")).toBeInTheDocument();
    expect(screen.getByRole("dialog", { name: "Editar publicación" })).toBeInTheDocument();
  });

  it("Editar guarda los cambios y muestra el mensaje de confirmación", async () => {
    const usuario = await abrirPagina();

    await usuario.click(within(tarjeta("Habitación individual amoblada")).getByRole("button", { name: "Editar" }));
    const dialogo = screen.getByRole("dialog", { name: "Editar publicación" });

    await usuario.clear(within(dialogo).getByLabelText("Título"));
    await usuario.type(within(dialogo).getByLabelText("Título"), "Cuarto renovado en San Miguel");
    await usuario.clear(within(dialogo).getByLabelText("Precio mensual (S/)"));
    await usuario.type(within(dialogo).getByLabelText("Precio mensual (S/)"), "700");
    await usuario.click(within(dialogo).getByRole("button", { name: "Guardar cambios" }));

    expect(await screen.findByText("Publicación actualizada correctamente.")).toBeInTheDocument();
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();

    const t = tarjeta("Cuarto renovado en San Miguel");
    expect(within(t).getByText(/700/)).toBeInTheDocument();
  });

  it("permite quitar imágenes pero exige conservar al menos una", async () => {
    const usuario = await abrirPagina();

    await usuario.click(within(tarjeta("Habitación individual amoblada")).getByRole("button", { name: "Editar" }));
    const dialogo = screen.getByRole("dialog", { name: "Editar publicación" });

    await usuario.click(within(dialogo).getByRole("button", { name: "Quitar imagen 3" }));
    await usuario.click(within(dialogo).getByRole("button", { name: "Quitar imagen 2" }));
    expect(within(dialogo).getByText("Imágenes (1)")).toBeInTheDocument();

    await usuario.click(within(dialogo).getByRole("button", { name: "Quitar imagen 1" }));
    await usuario.click(within(dialogo).getByRole("button", { name: "Guardar cambios" }));
    expect(within(dialogo).getByText("La publicación debe conservar al menos una imagen.")).toBeInTheDocument();
  });

  it("Desactivar y Activar cambian el estado y avisan al usuario", async () => {
    const usuario = await abrirPagina();

    await usuario.click(within(tarjeta("Habitación individual amoblada")).getByRole("button", { name: "Desactivar" }));
    expect(await screen.findByText("Publicación desactivada.")).toBeInTheDocument();
    expect(screen.getByTestId("desactivadas")).toHaveTextContent("3");

    await usuario.click(within(tarjeta("Habitación individual amoblada")).getByRole("button", { name: "Activar" }));
    expect(await screen.findByText("Publicación activada.")).toBeInTheDocument();
    expect(screen.getByTestId("desactivadas")).toHaveTextContent("2");
  });

  it("Eliminar pide confirmación, se puede cancelar y luego elimina", async () => {
    const usuario = await abrirPagina();

    await usuario.click(within(tarjeta("Habitación individual amoblada")).getByRole("button", { name: "Eliminar" }));
    const dialogo = screen.getByRole("dialog", { name: "Eliminar publicación" });

    await usuario.click(within(dialogo).getByRole("button", { name: "Cancelar" }));
    expect(screen.getByTestId("total")).toHaveTextContent("13");

    await usuario.click(within(tarjeta("Habitación individual amoblada")).getByRole("button", { name: "Eliminar" }));
    await usuario.click(screen.getByRole("button", { name: "Sí, eliminar" }));

    expect(await screen.findByText("Publicación eliminada.")).toBeInTheDocument();
    expect(screen.getByTestId("total")).toHaveTextContent("12");
    expect(screen.queryByText("Habitación individual amoblada")).not.toBeInTheDocument();
  });

  it("los cambios persisten al recargar y se pueden restaurar los datos de prueba", async () => {
    const usuario = await abrirPagina();

    await usuario.click(within(tarjeta("Habitación individual amoblada")).getByRole("button", { name: "Eliminar" }));
    await usuario.click(screen.getByRole("button", { name: "Sí, eliminar" }));
    await screen.findByText("Publicación eliminada.");

    // "Recargar" la página: se vuelve a montar la aplicación
    cleanup();
    await abrirPagina();
    expect(screen.getByTestId("total")).toHaveTextContent("12");

    await usuario.click(screen.getByRole("button", { name: "Restaurar datos de prueba" }));
    expect(await screen.findByText("Datos de prueba restaurados.")).toBeInTheDocument();
    expect(screen.getByTestId("total")).toHaveTextContent("13");
  });
});
