import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';
import {
  CreatedPlaygroup,
  InviteAccepted,
  PlaygroupDetail,
  PlaygroupList,
} from '../models/playgroup.models';

/** HTTP de /playgroups e /invites. Estado e regras moram no PlaygroupService. */
@Injectable({ providedIn: 'root' })
export class PlaygroupApiService {
  private http = inject(HttpClient);
  private api = `${environment.apiUrl}/playgroups`;
  private invites = `${environment.apiUrl}/invites`;

  list(): Observable<PlaygroupList> {
    return this.http.get<PlaygroupList>(this.api);
  }

  create(name: string): Observable<CreatedPlaygroup> {
    return this.http.post<CreatedPlaygroup>(this.api, { name });
  }

  detail(id: string): Observable<PlaygroupDetail> {
    return this.http.get<PlaygroupDetail>(`${this.api}/${id}`);
  }

  rename(id: string, name: string): Observable<{ id: string; name: string }> {
    return this.http.patch<{ id: string; name: string }>(`${this.api}/${id}`, { name });
  }

  renewInvite(id: string): Observable<{ inviteToken: string }> {
    return this.http.post<{ inviteToken: string }>(`${this.api}/${id}/invite/renew`, {});
  }

  setRole(id: string, userId: number, role: 'admin' | 'member'): Observable<PlaygroupDetail> {
    return this.http.patch<PlaygroupDetail>(`${this.api}/${id}/members/${userId}`, { role });
  }

  removeMember(id: string, userId: number, renewInvite: boolean): Observable<PlaygroupDetail> {
    return this.http.delete<PlaygroupDetail>(`${this.api}/${id}/members/${userId}`, { body: { renewInvite } });
  }

  leave(id: string): Observable<void> {
    return this.http.post<void>(`${this.api}/${id}/leave`, {});
  }

  transfer(id: string, userId: number): Observable<PlaygroupDetail> {
    return this.http.post<PlaygroupDetail>(`${this.api}/${id}/transfer`, { userId });
  }

  remove(id: string, confirmName: string): Observable<void> {
    return this.http.delete<void>(`${this.api}/${id}`, { body: { confirmName } });
  }

  previewInvite(token: string): Observable<{ name: string }> {
    return this.http.get<{ name: string }>(`${this.invites}/${encodeURIComponent(token)}`);
  }

  acceptInvite(token: string): Observable<InviteAccepted> {
    return this.http.post<InviteAccepted>(`${this.invites}/${encodeURIComponent(token)}/accept`, {});
  }
}
