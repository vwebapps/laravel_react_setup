<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <meta http-equiv="X-UA-Compatible" content="ie=edge">
    <title>Admin Panel — Portal Login</title>

    <link rel="icon" href="{{ config('app.media_url').'/'.config('settings.favicon') }}" type="image/x-icon">

    <!-- Google Fonts -->
    <link rel="preconnect" href="https://fonts.googleapis.com">
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
    <link href="https://fonts.googleapis.com/css2?family=Outfit:wght@300;400;500;600;700;800&family=Plus+Jakarta+Sans:ital,wght@0,300;0,400;0,500;0,600;0,700;0,800;1,400;1,600&display=swap" rel="stylesheet">

     <!-- Scripts -->
    @viteReactRefresh
    @vite(['resources/css/app.css', 'resources/js/app.jsx'])

    @php
        $url = url("/");
        $isLoggedIn = auth()->user() != null ? 1 : 0;
    @endphp

    <script>
        window.auth = {
            apiUrl: @json($url),
            isLoggedIn:{{$isLoggedIn}},
        };
    </script>
</head>
<body>
    <div id="app"></div>
</body>
</html>