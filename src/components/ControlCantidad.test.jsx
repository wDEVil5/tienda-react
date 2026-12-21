import { describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import ControlCantidad from "./ControlCantidad.jsx";

describe("ControlCantidad", () => {
  it("identifica el producto en los controles accesibles y permite aumentar", () => {
    const onAumentar = vi.fn();

    render(
      <ControlCantidad
        cantidad={1}
        nombreProducto="Leche entera 1 L"
        onDisminuir={vi.fn()}
        onAumentar={onAumentar}
        onFijar={vi.fn()}
      />,
    );

    expect(screen.getByRole("textbox", { name: "Cantidad de Leche entera 1 L" })).toHaveValue("1");
    fireEvent.click(screen.getByRole("button", { name: "Aumentar cantidad de Leche entera 1 L" }));
    expect(onAumentar).toHaveBeenCalledOnce();
  });
});
