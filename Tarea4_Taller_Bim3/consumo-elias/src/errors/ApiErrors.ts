export class ErrorAplicacion extends Error {
  public readonly tipo: string;

  constructor(tipo: string, mensaje: string) {
    super(mensaje);
    this.tipo = tipo;
    this.name = tipo;
  }
}

export class ErrorRed extends ErrorAplicacion {
  constructor(mensaje: string, public readonly causaOriginal?: unknown) {
    super("ErrorRed", mensaje);
  }
}

export class ErrorHTTP extends ErrorAplicacion {
  constructor(public readonly status: number, mensaje: string) {
    super("ErrorHTTP", `${mensaje} (status ${status})`);
  }
}

export class ErrorTiempoEspera extends ErrorAplicacion {
  constructor(mensaje: string) {
    super("ErrorTiempoEspera", mensaje);
  }
}

export class ErrorDatosInvalidos extends ErrorAplicacion {
  constructor(mensaje: string) {
    super("ErrorDatosInvalidos", mensaje);
  }
}

export class ErrorPersistencia extends ErrorAplicacion {
  constructor(mensaje: string, public readonly causaOriginal?: unknown) {
    super("ErrorPersistencia", mensaje);
  }
}
