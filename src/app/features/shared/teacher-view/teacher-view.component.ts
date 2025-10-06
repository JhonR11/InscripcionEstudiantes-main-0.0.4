import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { TableModule } from "primeng/table";
import { Tag } from "primeng/tag";

@Component({
  selector: 'app-teacher-view',
  imports: [TableModule, Tag],
  templateUrl: './teacher-view.component.html',
})
export class TeacherViewComponent {

  students = signal([
    {
      id: 1,
      nombre: 'Laura Gómez',
      correo: 'laura.gomez@correo.com',
      carrera: 'Ingeniería de Sistemas',
      promedio: 4.2,
      estado: 'Activo',
    },
    {
      id: 2,
      nombre: 'Carlos Pérez',
      correo: 'carlos.perez@correo.com',
      carrera: 'Administración de Empresas',
      promedio: 3.8,
      estado: 'Inactivo',
    },
    {
      id: 3,
      nombre: 'María Rodríguez',
      correo: 'maria.rodriguez@correo.com',
      carrera: 'Diseño Gráfico',
      promedio: 4.6,
      estado: 'Activo',
    },
  ]);

  // --- MOCK de Grupos ---
  grupos = signal([
    { id: 1, clase: 'Programación Web', salon: 'Aula 201' },
    { id: 2, clase: 'Bases de Datos', salon: 'Aula 305' },
    { id: 3, clase: 'Diseño UX/UI', salon: 'Laboratorio 2' },
  ]);

  getSeverity(estado: string) {
    switch (estado.toLowerCase()) {
      case 'activo':
        return 'success';
      case 'inactivo':
        return 'danger';
      default:
        return 'info';
    }
  }
}
