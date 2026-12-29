import {render, screen} from "@testing-library/react";
import Usuarios from "./Usuarios";

test("una caída de la API muestra un aviso y mantiene vacía la lista de usuarios", async () => {
  const original = global.fetch;
  global.fetch = jest.fn().mockResolvedValue({ok:false});
  try {
    render(<Usuarios/>);
    expect(await screen.findByRole("alert")).toHaveTextContent("No se pudieron cargar");
    expect(screen.queryByText(/@empresa.com/)).toBeNull();
  } finally {
    global.fetch = original;
  }
});
