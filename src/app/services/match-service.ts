import { HttpClient, HttpParams } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import {
    CreateMatchPayload,
    FinishMatchPayload,
    MatchDto,
    OverallTotal,
    RankingEntry,
    RecentDeck,
    StartMatchResponse,
    TableState,
    UserStats
} from '../models/match.models';
import { environment } from '../../environments/environment';

/** Recorte do histórico em `GET /match/user/:userId`; tudo opcional. */
export interface MatchHistoryQuery {
    limit?: number;
    offset?: number;
    result?: 'wins' | 'losses' | 'fun' | 'open';
    commander?: string;
    /** Uuid do deck no assento da pessoa (placar do Deck da vez). */
    deck?: string;
}

@Injectable({ providedIn: 'root' })
export class MatchService {
    private http = inject(HttpClient);
    private API_URL = `${environment.apiUrl}/match`;

    startMatch(payload: CreateMatchPayload): Observable<StartMatchResponse> {
        return this.http.post<StartMatchResponse>(`${this.API_URL}/start`, payload);
    }

    finishMatch(matchId: number, payload: FinishMatchPayload): Observable<{ message: string }> {
        return this.http.patch<{ message: string }>(`${this.API_URL}/finish/${matchId}`, payload);
    }

    /** Grava a mesa no servidor: é o que outro celular usa para continuar. */
    saveTable(matchId: number, table: TableState): Observable<{ savedAt: string }> {
        return this.http.put<{ savedAt: string }>(`${this.API_URL}/${matchId}/table`, table);
    }

    getMatchById(matchId: number): Observable<MatchDto> {
        return this.http.get<MatchDto>(`${this.API_URL}/${matchId}`);
    }

    /**
     * Partidas da pessoa, da mais recente para trás. Sem opções, o histórico
     * inteiro. `limit` (1–50) e `offset` recortam; `result` (do ponto de vista
     * dela) e `commander` (comparado sem acento e sem caixa) filtram na API,
     * antes do recorte.
     */
    getMatchesByUser(userId: number, opts: MatchHistoryQuery = {}): Observable<MatchDto[]> {
        let params = new HttpParams();
        if (opts.limit) params = params.set('limit', opts.limit);
        if (opts.offset !== undefined) params = params.set('offset', opts.offset);
        if (opts.result) params = params.set('result', opts.result);
        if (opts.commander) params = params.set('commander', opts.commander);
        if (opts.deck) params = params.set('deck', opts.deck);
        return this.http.get<MatchDto[]>(`${this.API_URL}/user/${userId}`, { params });
    }

    getUserStats(userId: number): Observable<UserStats> {
        return this.http.get<UserStats>(`${this.API_URL}/user/${userId}/stats`);
    }

    getRecentDecks(userId: number, limit = 5): Observable<RecentDeck[]> {
        return this.http.get<RecentDeck[]>(`${this.API_URL}/user/${userId}/recent-decks?limit=${limit}`);
    }

    /** Total geral da própria conta, somando os playgroups atuais (RF-010). */
    getTotal(): Observable<OverallTotal> {
        return this.http.get<OverallTotal>(`${this.API_URL}/total`);
    }

    getRanking(top = 10): Observable<RankingEntry[]> {
        return this.http.get<RankingEntry[]>(`${this.API_URL}/ranking?top=${top}`);
    }
}
