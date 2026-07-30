<?php

use App\Http\Middleware\AddRequestId;
use App\Http\Responses\ApiResponse;
use Illuminate\Auth\Access\AuthorizationException;
use Illuminate\Auth\AuthenticationException;
use Illuminate\Database\Eloquent\ModelNotFoundException;
use Illuminate\Foundation\Application;
use Illuminate\Foundation\Configuration\Exceptions;
use Illuminate\Foundation\Configuration\Middleware;
use Illuminate\Http\Request;
use Illuminate\Support\Str;
use Illuminate\Validation\ValidationException;
use Symfony\Component\HttpKernel\Exception\HttpException;
use Symfony\Component\HttpKernel\Exception\NotFoundHttpException;

return Application::configure(basePath: dirname(__DIR__))
    ->withRouting(
        web: __DIR__.'/../routes/web.php',
        api: __DIR__.'/../routes/api.php',
        commands: __DIR__.'/../routes/console.php',
        health: '/up',
    )
    ->withMiddleware(function (Middleware $middleware): void {
        $middleware->api(prepend: [
            AddRequestId::class,
        ]);
    })
    ->withExceptions(function (Exceptions $exceptions): void {
        $exceptions->render(function (Throwable $e, Request $request) {
            if (! $request->expectsJson() && ! $request->is('api/*')) {
                return null;
            }

            $status = match (true) {
                $e instanceof ValidationException => 422,
                $e instanceof NotFoundHttpException => 404,
                $e instanceof ModelNotFoundException => 404,
                $e instanceof AuthenticationException => 401,
                $e instanceof AuthorizationException => 403,
                $e instanceof HttpException => $e->getStatusCode(),
                default => 500,
            };

            $code = match ($status) {
                404 => 'NOT_FOUND',
                401 => 'UNAUTHENTICATED',
                403 => 'FORBIDDEN',
                422 => 'VALIDATION_ERROR',
                429 => 'TOO_MANY_REQUESTS',
                default => 'INTERNAL_ERROR',
            };

            $message = match (true) {
                $e instanceof NotFoundHttpException && $request->is('api/*') => 'The requested resource was not found.',
                $e instanceof NotFoundHttpException => 'Not Found.',
                $e instanceof AuthenticationException => 'Unauthenticated.',
                $e instanceof AuthorizationException => 'Forbidden.',
                $e instanceof ValidationException => 'The given data was invalid.',
                $status === 500 => 'An internal error occurred.',
                default => $e->getMessage() ?: 'An error occurred.',
            };

            $details = match (true) {
                $e instanceof ValidationException => $e->errors(),
                default => null,
            };

            $response = ApiResponse::error($code, $message, $status, $details);

            $requestId = (string) $request->attributes->get('request_id', Str::uuid()->toString());
            $response->headers->set('X-Request-Id', $requestId);

            return $response;
        });
    })->create();
