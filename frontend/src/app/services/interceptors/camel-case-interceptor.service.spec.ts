import { HttpRequest, HttpResponse } from '@angular/common/http';
import { firstValueFrom, of } from 'rxjs';
import { camelCaseInterceptor } from './camel-case-interceptor.service';

describe('camelCaseInterceptor', () => {
  it('leaves blob responses unchanged', async () => {
    const request = new HttpRequest('GET', '/thumbnail/photo/id', null, { responseType: 'blob' });
    const response = new HttpResponse({ body: new Blob(['thumbnail']) });

    const result = await firstValueFrom(camelCaseInterceptor(request, () => of(response)));

    expect(result).toBe(response);
  });

  it('converts keys in JSON responses', async () => {
    const request = new HttpRequest('GET', '/media');
    const response = new HttpResponse({ body: { file_name: 'photo.jpg' } });

    const result = await firstValueFrom(camelCaseInterceptor(request, () => of(response)));

    expect(result).toBeInstanceOf(HttpResponse);
    if (result instanceof HttpResponse) {
      expect(result.body).toEqual({ fileName: 'photo.jpg' });
    }
  });
});
