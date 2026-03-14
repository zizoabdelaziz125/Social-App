import { HttpInterceptorFn } from '@angular/common/http';

export const headerInterceptor: HttpInterceptorFn = (req, next) => {
  // Request
  const token = localStorage.getItem("token");
  if(token){
    req = req.clone({
      setHeaders:{
        'AUTHORIZATION' : `Bearer ${token}`
      }
    });
  }
  return next(req); // Response
};
