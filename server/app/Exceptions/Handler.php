<?php

namespace App\Exceptions;

use Illuminate\Auth\AuthenticationException;
use Illuminate\Foundation\Exceptions\Handler as ExceptionHandler;
use Illuminate\Http\Exceptions\HttpResponseException;
use Illuminate\Validation\ValidationException;
use Symfony\Component\HttpKernel\Exception\HttpExceptionInterface;
use Throwable;

class Handler extends ExceptionHandler
{
    /**
     * A list of the exception types that are not reported.
     *
     * @var array<int, class-string<Throwable>>
     */
    protected $dontReport = [
        //
    ];

    /**
     * A list of the inputs that are never flashed for validation exceptions.
     *
     * @var array<int, string>
     */
    protected $dontFlash = [
        'current_password',
        'password',
        'password_confirmation',
    ];

    /**
     * Register the exception handling callbacks for the application.
     *
     * @return void
     */
    public function register()
    {
        $this->reportable(function (Throwable $e) {
            //
        });
    }

    /**
     * Render every exception as JSON with the matching HTTP status.
     *
     * @param \Illuminate\Http\Request $request
     * @param \Throwable $exception
     * @return \Illuminate\Http\JsonResponse|\Symfony\Component\HttpFoundation\Response
     */
    public function render($request, Throwable $exception)
    {
        // Thrown by abort(response()): the response is already complete.
        if ($exception instanceof HttpResponseException) {
            return $exception->getResponse();
        }

        $exception = $this->prepareException($exception);
        $status = $this->getStatus($exception);

        $body = [
            'success' => false,
            'status' => 'error',
            'message' => $this->getMessage($exception, $status),
        ];

        if ($exception instanceof ValidationException) {
            $body['errors'] = $exception->errors();
        }

        $headers = $exception instanceof HttpExceptionInterface ? $exception->getHeaders() : [];

        return response()->json($body, $status, $headers);
    }

    /**
     * Get the HTTP status that describes the exception.
     */
    protected function getStatus(Throwable $exception): int
    {
        return match (true) {
            $exception instanceof ValidationException => $exception->status,
            $exception instanceof AuthenticationException => 401,
            $exception instanceof HttpExceptionInterface => $exception->getStatusCode(),
            default => 500,
        };
    }

    /**
     * Get the error message for the client. Details of server errors (SQL, file paths) stay in the
     * log unless debugging is on.
     */
    protected function getMessage(Throwable $exception, int $status): string
    {
        if ($exception instanceof ValidationException) {
            return collect($exception->errors())->flatten()->first() ?? 'Validation failed.';
        }

        if ($status === 404) {
            return 'Resource not found.';
        }

        if ($status >= 500 && !config('app.debug')) {
            return 'Something went wrong on the server. Please try again later.';
        }

        return $exception->getMessage() ?: 'An unexpected error occurred.';
    }
}
