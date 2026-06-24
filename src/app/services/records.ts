import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

export interface RecordDTO {
  punctuation: number;
  ufos: number;
  disposedTime: number;
}

@Injectable({ providedIn: 'root' })
export class RecordsService {
  private apiUrl = 'http://wd.etsisi.upm.es:10000';

  constructor(private http: HttpClient) {}

  getGeneralRecords(): Observable<any> {
    return this.http.get(`${this.apiUrl}/records`);
  }

  saveRecord(record: RecordDTO): Observable<any> {
    return this.http.post(`${this.apiUrl}/records`, record);
  }

  getUserRecordsFromUpm(username: string): Observable<any> {
    return this.http.get(`${this.apiUrl}/users/${username}`);
  }
}
