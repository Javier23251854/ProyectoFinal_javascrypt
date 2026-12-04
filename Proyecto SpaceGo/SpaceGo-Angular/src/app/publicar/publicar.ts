
import {
  Component,
  ElementRef,
  OnDestroy,
  ViewChild,
  inject,
  signal
} from '@angular/core';
import { HttpErrorResponse } from '@angular/common/http';
import {
  FormBuilder,
  ReactiveFormsModule,
  Validators
} from '@angular/forms';

import { AlojamientoService } from '../core/services/alojamiento.service';

interface Provincia {
  nombre: string;
  distritos: string[];
}

interface Departamento {
  nombre: string;
  provincias: Provincia[];
}

let leafletPendiente: Promise<any> | null = null;

function cargarLeaflet(): Promise<any> {
  const global = window as any;

  if (global.L) {
    return Promise.resolve(global.L);
  }

  leafletPendiente ??= new Promise((resolve, reject) => {
    const estilos = document.createElement('link');
    estilos.rel = 'stylesheet';
    estilos.href = 'https://unpkg.com/leaflet@1.9.4/dist/leaflet.css';
    document.head.appendChild(estilos);

    const script = document.createElement('script');
    script.src = 'https://unpkg.com/leaflet@1.9.4/dist/leaflet.js';
    script.onload = () => resolve(global.L);
    script.onerror = () => {
      leafletPendiente = null;
      script.remove();
      reject(new Error('No se pudo cargar Leaflet'));
    };
    document.head.appendChild(script);
  });

  return leafletPendiente;
}

@Component({
  selector: 'app-publicar',
  standalone: true,
  imports: [ReactiveFormsModule],
  templateUrl: './publicar.html',
  styleUrl: './publicar.css'
})
export class Publicar implements OnDestroy {

  private fb = inject(FormBuilder);
  private alojamientoService = inject(AlojamientoService);

  pasoActual = 1;
  totalPasos = 5;
  pasoMaximo = 1;

  coordenadas = signal<{ latitud: number; longitud: number } | null>(null);
  mensajeUbicacion = signal('');
  mensajeError = signal('');
  enviando = signal(false);

  private leaflet: any = null;
  private mapa: any = null;
  private marcador: any = null;

  private camposPorPaso: Record<number, string[]> = {
    1: ['titulo', 'tipo', 'precio', 'descripcion', 'correo', 'telefono'],
    2: ['departamento', 'provincia', 'distrito', 'referencia']
  };

  formulario = this.fb.group({
    titulo: ['', [
      Validators.required,
      Validators.maxLength(60)
    ]],

    tipo: ['', Validators.required],

    precio: ['', [
      Validators.required,
      Validators.pattern(/^\d+(\.\d{1,2})?$/)
    ]],

    descripcion: ['', [
      Validators.required,
      Validators.maxLength(300)
    ]],

    correo: ['', [
      Validators.required,
      Validators.email
    ]],

    telefono: ['', [
      Validators.required,
      Validators.pattern(/^\d{9}$/)
    ]],

    departamento: ['', Validators.required],

    provincia: ['', Validators.required],

    distrito: ['', Validators.required],

    referencia: ['', [
      Validators.required,
      Validators.maxLength(120)
    ]],

    caracteristicas: [[] as string[]],

    fotos: this.fb.control<File[] | null>(null)
  });

  ubicaciones: Departamento[] = [
    {
      nombre: 'Lima',
      provincias: [{
        nombre: 'Lima',
        distritos: [
          'San Miguel',
          'San Isidro',
          'Miraflores',
          'Surco',
          'Barranco',
          'San Borja',
          'La Molina',
          'Los Olivos',
          'San Juan de Lurigancho'
        ]
      }]
    },

    {
      nombre: 'Arequipa',
      provincias: [{
        nombre: 'Arequipa',
        distritos: [
          'Arequipa',
          'Cayma',
          'Cerro Colorado',
          'Yanahuara'
        ]
      }]
    },

    {
      nombre: 'Cusco',
      provincias: [{
        nombre: 'Cusco',
        distritos: [
          'Cusco',
          'San Sebastián',
          'San Jerónimo',
          'Santiago'
        ]
      }]
    },

    {
      nombre: 'La Libertad',
      provincias: [{
        nombre: 'Trujillo',
        distritos: [
          'Trujillo',
          'Víctor Larco Herrera',
          'Huanchaco',
          'La Esperanza',
          'El Porvenir'
        ]
      }]
    },

    {
      nombre: 'Piura',
      provincias: [{
        nombre: 'Piura',
        distritos: [
          'Piura',
          'Castilla',
          'Veintiséis de Octubre'
        ]
      }]
    },

    {
      nombre: 'Lambayeque',
      provincias: [{
        nombre: 'Chiclayo',
        distritos: [
          'Chiclayo',
          'José Leonardo Ortiz',
          'La Victoria',
          'Pimentel'
        ]
      }]
    },

    {
      nombre: 'Junín',
      provincias: [{
        nombre: 'Huancayo',
        distritos: [
          'Huancayo',
          'El Tambo',
          'Chilca'
        ]
      }]
    },

    {
      nombre: 'Ica',
      provincias: [{
        nombre: 'Ica',
        distritos: [
          'Ica',
          'Parcona',
          'La Tinguiña'
        ]
      }]
    },

    {
      nombre: 'Tacna',
      provincias: [{
        nombre: 'Tacna',
        distritos: [
          'Tacna',
          'Alto de la Alianza',
          'Ciudad Nueva',
          'Gregorio Albarracín'
        ]
      }]
    },

    {
      nombre: 'Puno',
      provincias: [
        {
          nombre: 'Puno',
          distritos: [
            'Puno',
            'Acora',
            'Chucuito'
          ]
        },
        {
          nombre: 'San Román',
          distritos: [
            'Juliaca',
            'Cabana',
            'Cabanillas'
          ]
        }
      ]
    },

    {
      nombre: 'Áncash',
      provincias: [{
        nombre: 'Huaraz',
        distritos: [
          'Huaraz',
          'Independencia',
          'Jangas'
        ]
      }]
    }
  ];

  departamentoSeleccionado = '';
  provinciaSeleccionada = '';
  distritoSeleccionado = '';

  provinciasDisponibles: Provincia[] = [];
  distritosDisponibles: string[] = [];

  caracteristicasSeleccionadas = new Set<string>();

  fotosSeleccionadas: File[] = [];

  previsualizacionesFotos: string[] = [];

  private limpiarPrevisualizaciones(): void {
    this.previsualizacionesFotos.forEach(url => {
      URL.revokeObjectURL(url);
    });

    this.previsualizacionesFotos = [];
  }

  cambiarDepartamento(nombre: string): void {
    this.departamentoSeleccionado = nombre;
    this.provinciaSeleccionada = '';
    this.distritoSeleccionado = '';

    const departamento = this.ubicaciones.find(
      item => item.nombre === nombre
    );

    this.provinciasDisponibles =
      departamento?.provincias ?? [];

    this.distritosDisponibles = [];

    this.formulario.patchValue({
      departamento: nombre,
      provincia: '',
      distrito: ''
    });
  }

  cambiarProvincia(nombre: string): void {
    this.provinciaSeleccionada = nombre;
    this.distritoSeleccionado = '';

    const provincia = this.provinciasDisponibles.find(
      item => item.nombre === nombre
    );

    this.distritosDisponibles =
      provincia?.distritos ?? [];

    this.formulario.patchValue({
      provincia: nombre,
      distrito: ''
    });
  }

  cambiarDistrito(nombre: string): void {
    this.distritoSeleccionado = nombre;

    this.formulario.patchValue({
      distrito: nombre
    });
  }

  cambiarReferencia(valor: string): void {
    this.formulario.patchValue({
      referencia: valor
    });
  }

  cambiarCaracteristica(
    event: Event,
    caracteristica: string
  ): void {
    const input = event.target as HTMLInputElement;

    if (input.checked) {
      this.caracteristicasSeleccionadas.add(caracteristica);
    } else {
      this.caracteristicasSeleccionadas.delete(caracteristica);
    }

    this.formulario.patchValue({
      caracteristicas: [
        ...this.caracteristicasSeleccionadas
      ]
    });
  }

  seleccionarFotos(event: Event): void {
    const input = event.target as HTMLInputElement;

    if (!input.files) {
      return;
    }

    this.limpiarPrevisualizaciones();

    this.fotosSeleccionadas =
      Array.from(input.files).slice(0, 3);

    this.previsualizacionesFotos =
      this.fotosSeleccionadas.map(foto =>
        URL.createObjectURL(foto)
      );

    this.formulario.patchValue({
      fotos: this.fotosSeleccionadas
    });

    // Permite volver a seleccionar los mismos archivos.
    input.value = '';
  }

  @ViewChild('mapaUbicacion')
  set contenedorMapa(referencia: ElementRef<HTMLElement> | undefined) {
    this.destruirMapa();

    if (referencia) {
      void this.iniciarMapa(referencia.nativeElement);
    }
  }

  private async iniciarMapa(contenedor: HTMLElement): Promise<void> {
    try {
      const L = await cargarLeaflet();

      if (!contenedor.isConnected) {
        return;
      }

      const actual = this.coordenadas();

      this.leaflet = L;
      this.mapa = L.map(contenedor).setView(
        actual ? [actual.latitud, actual.longitud] : [-12.0464, -77.0428],
        actual ? 16 : 13
      );

      L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '&copy; OpenStreetMap contributors',
        maxZoom: 19
      }).addTo(this.mapa);

      this.mapa.on('click', (evento: any) =>
        this.marcarUbicacion(evento.latlng.lat, evento.latlng.lng)
      );

      if (actual) {
        this.colocarMarcador(actual.latitud, actual.longitud);
      }

      setTimeout(() => this.mapa?.invalidateSize(), 0);
    } catch {
      this.mensajeUbicacion.set(
        'No se pudo cargar el mapa. Revisa tu conexión a internet.'
      );
    }
  }

  private destruirMapa(): void {
    this.mapa?.remove();
    this.mapa = null;
    this.marcador = null;
  }

  private colocarMarcador(latitud: number, longitud: number): void {
    if (!this.mapa) {
      return;
    }

    if (this.marcador) {
      this.marcador.setLatLng([latitud, longitud]);
    } else {
      this.marcador = this.leaflet
        .marker([latitud, longitud])
        .addTo(this.mapa);
    }
  }

  private marcarUbicacion(latitud: number, longitud: number): void {
    const lat = Number(latitud.toFixed(6));
    const lng = Number(longitud.toFixed(6));

    this.coordenadas.set({ latitud: lat, longitud: lng });
    this.mensajeUbicacion.set('');
    this.colocarMarcador(lat, lng);
  }

  usarMiUbicacion(): void {
    if (!navigator.geolocation) {
      this.mensajeUbicacion.set(
        'Tu navegador no permite obtener la ubicación. Márcala en el mapa.'
      );
      return;
    }

    navigator.geolocation.getCurrentPosition(
      ({ coords }) => {
        this.marcarUbicacion(coords.latitude, coords.longitude);
        this.mapa?.setView([coords.latitude, coords.longitude], 16);
      },
      () => this.mensajeUbicacion.set(
        'No se pudo obtener tu ubicación. Puedes marcarla haciendo clic en el mapa.'
      ),
      { enableHighAccuracy: true, timeout: 10000 }
    );
  }

  ngOnDestroy(): void {
    this.destruirMapa();
  }

  obtenerUbicacionCompleta(): string {
    const {
      departamento,
      provincia,
      distrito
    } = this.formulario.value;

    return [
      departamento,
      provincia,
      distrito
    ]
      .filter(Boolean)
      .join(', ');
  }

  irAlPaso(paso: number): void {
    if (!this.puedeIrAlPaso(paso)) {
      return;
    }

    this.pasoActual = paso;
  }

  private pasoValido(paso: number): boolean {
    const campos = this.camposPorPaso[paso] ?? [];

    campos.forEach(campo => this.formulario.get(campo)?.markAsTouched());

    return campos.every(campo => this.formulario.get(campo)?.valid);
  }

  siguientePaso(): void {
    if (this.pasoActual >= this.totalPasos) {
      return;
    }

    if (!this.pasoValido(this.pasoActual)) {
      this.mensajeError.set(
        'Completa los campos obligatorios para continuar.'
      );
      return;
    }

    this.mensajeError.set('');
    this.pasoActual++;

    if (this.pasoActual > this.pasoMaximo) {
      this.pasoMaximo = this.pasoActual;
    }
  }

  pasoAnterior(): void {
    if (this.pasoActual > 1) {
      this.pasoActual--;
    }
  }

  puedeIrAlPaso(paso: number): boolean {
    return paso <= this.pasoMaximo;
  }

  guardarYPublicar(): void {
    if (this.enviando()) {
      return;
    }

    if (this.formulario.invalid) {
      this.formulario.markAllAsTouched();

      this.pasoActual =
        [1, 2].find(paso => !this.pasoValido(paso)) ?? this.pasoActual;

      this.mensajeError.set(
        'Revisa los campos obligatorios antes de publicar.'
      );
      return;
    }

    const datos = this.formulario.value;
    const coordenadas = this.coordenadas();

    this.enviando.set(true);
    this.mensajeError.set('');

    const fallar = (error: HttpErrorResponse, mensaje: string): void => {
      this.enviando.set(false);
      this.mensajeError.set(error.error?.mensaje ?? mensaje);
    };

    // Primero se suben las fotografías.
    // Después se crea el alojamiento con sus direcciones.
    const crearPublicacion = (rutasImagenes: string[]): void => {

      const nuevoAlojamiento = {
        titulo: datos.titulo || '',
        tipo: datos.tipo || '',
        precio: Number(datos.precio) || 0,
        departamento: datos.departamento || '',
        provincia: datos.provincia || '',
        distrito: datos.distrito || '',

        imagen: rutasImagenes[0] || '/Imagenes/logo cuarto.png',
        imagenes: rutasImagenes,

        descripcion: datos.descripcion || '',

        contacto: {
          telefono: datos.telefono || '',
          correo: datos.correo || ''
        },

        referencia: datos.referencia || '',
        caracteristicas: datos.caracteristicas || [],

        ...coordenadas,

        fecha: new Date().toISOString().split('T')[0]
      };

      this.alojamientoService
        .crearAlojamiento(nuevoAlojamiento)
        .subscribe({
          next: () => window.location.assign('/administrar-publicaciones'),
          error: (error: HttpErrorResponse) =>
            fallar(error, 'No se pudo publicar el alojamiento.')
        });
    };

    // Si se seleccionaron fotografías, se suben primero.
    if (this.fotosSeleccionadas.length > 0) {

      this.alojamientoService
        .subirImagenes(this.fotosSeleccionadas)
        .subscribe({
          next: (respuesta) => crearPublicacion(respuesta.imagenes),
          error: (error: HttpErrorResponse) =>
            fallar(error, 'No se pudieron subir las fotografías.')
        });

    } else {
      // Si no se seleccionaron fotografías,
      // se conserva el logo como imagen predeterminada.
      crearPublicacion([]);
    }
  }
}
