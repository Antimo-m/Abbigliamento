<?php

/*
| Impostazioni del negozio che dipendono dall'ambiente.
| Le impostazioni modificabili dal gestionale finiranno nella tabella
| `settings` (vedi docs/database): qui resta solo ciò che serve all'avvio.
*/

return [

    // Indirizzo del portale clienti: serve per i link nelle email
    // (verifica indirizzo, recupero password, ordine).
    'frontend_url' => env('FRONTEND_URL', 'http://localhost:5173'),

    // Le date si salvano in UTC e si mostrano in questo fuso.
    'display_timezone' => env('SHOP_DISPLAY_TIMEZONE', 'Europe/Rome'),

    // Lingue del portale. La prima è la predefinita: si usa quando il client
    // non indica una lingua gestita e quando manca una traduzione.
    'locales' => ['it', 'en'],

    // Valuta unica del negozio (codice ISO 4217). Gli importi sono interi in centesimi.
    'currency' => 'EUR',

];
