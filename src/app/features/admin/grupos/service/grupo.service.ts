import { inject, Injectable } from '@angular/core';
import { grupo } from '../model/grupo.type';
import { environment } from '@environments/environment';
import { HttpClient, HttpParams } from '@angular/common/http';
import { ContentResponse, ContentResponsePaginated } from '@core/shared/types';
import { Observable, catchError, throwError } from 'rxjs';
import { grupoDto } from '../model/grupoDto.type';
import { schedule } from '../../schedules/model/schedule.type';

@Injectable({
  providedIn: 'root',
})
export class GrupoService {
  http = inject(HttpClient);
  api = `${environment.back}/groups`;

  GetGruposPorConvocatoriaStudent(
    groupId: string
  ): Observable<ContentResponse<grupoDto>> {
    return this.http
      .get<ContentResponse<grupoDto>>(`${this.api}/${groupId}`)
      .pipe(catchError((error) => throwError(() => error)));
  }


  GetGruposPorConvocatoriaProfessor(
    page: number,
    idConvocatoria: string,
    professorId: string
  ): Observable<ContentResponse<grupoDto[]>> {
    let params = new HttpParams();
    if (page) {
      params = params.append('page', page);
    }
    params = params.append('callId', idConvocatoria);
    params = params.append('professorId', professorId);

    return this.http
      .get<ContentResponse<grupoDto[]>>(
        `${this.api}/get-by-call-professor/${idConvocatoria}`,
        { params }
      )
      .pipe(catchError((error) => throwError(() => error)));
  }

  GetGrupo(id: string): Observable<ContentResponse<grupoDto>> {
    return this.http
      .get<ContentResponse<grupoDto>>(`${this.api}/${id}`)
      .pipe(catchError((error) => throwError(() => error)));
  }

  GetGrupos(callId: string): Observable<ContentResponse<grupoDto[]>> {
    const params = new HttpParams().set('callId', callId);
    return this.http
      .get<ContentResponse<grupoDto[]>>(this.api, { params })
      .pipe(catchError((error) => throwError(() => error)));
  }

  CreateGrupo(grupo: grupo): Observable<ContentResponse<grupoDto>> {
    return this.http
      .post<ContentResponse<grupoDto>>(this.api, grupo)
      .pipe(catchError((error) => throwError(() => error)));
  }

  AbrirGrupo(id: string): Observable<ContentResponse<grupoDto>> {
    return this.http
      .patch<ContentResponse<grupoDto>>(`${this.api}/${id}/open`, {})
      .pipe(catchError((error) => throwError(() => error)));
  }

  CancelarGrupo(id: string): Observable<ContentResponse<grupoDto>> {
    return this.http
      .patch<ContentResponse<grupoDto>>(`${this.api}/${id}/cancel`, {})
      .pipe(catchError((error) => throwError(() => error)));
  }

  CerrarGrupo(id: string): Observable<ContentResponse<grupoDto>> {
    return this.http
      .patch<ContentResponse<grupoDto>>(`${this.api}/${id}/close`, {})
      .pipe(catchError((error) => throwError(() => error)));
  }

  AsignarProfessorGrupo(
    id: string,
    professorId: string
  ): Observable<ContentResponse<grupoDto>> {
    const params = new HttpParams().append('professorId', professorId);
    return this.http
      .patch<ContentResponse<grupoDto>>(
        `${this.api}/${id}/professor/assign`,
        {},
        { params }
      )
      .pipe(catchError((error) => throwError(() => error)));
  }

  DesasignarProfessorGrupo(
    id: string,
    professorId: string
  ): Observable<ContentResponse<grupoDto>> {
    const params = new HttpParams().append('professorId', professorId);
    return this.http
      .patch<ContentResponse<grupoDto>>(
        `${this.api}/${id}/professor/unassign`,
        {},
        { params }
      )
      .pipe(catchError((error) => throwError(() => error)));
  }

  SincronizarHorarioGrupo(
    grupoId: string,
    schedule: schedule[]
  ): Observable<ContentResponse<grupoDto>> {
    return this.http
      .patch<ContentResponse<grupoDto>>(
        `${this.api}/${grupoId}/schedules/sync`,
        { schedule }
      )
      .pipe(catchError((error) => throwError(() => error)));
  }
}
