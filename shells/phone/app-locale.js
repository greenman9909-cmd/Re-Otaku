/* Localized app chrome. Catalogue titles, synopses and subtitles have their own languages. */
(() => {
  const locales = [
    ["es", "Español", "Hola"], ["en", "English", "Hello"], ["ja", "日本語", "こんにちは"],
    ["pt", "Português (Brasil)", "Olá"], ["fr", "Français", "Bonjour"], ["it", "Italiano", "Ciao"], ["de", "Deutsch", "Hallo"],
    ["ko", "한국어", "안녕하세요"], ["tr", "Türkçe", "Merhaba"], ["hi", "हिन्दी", "नमस्ते"],
    ["vi", "Tiếng Việt", "Xin chào"], ["zh", "中文", "你好"]
  ];
  const translations = new Map(`Subtítulos grabados en la imagen, en inglés. Útil cuando faltan subtítulos.|Subtitles burned into the picture, in English. Handy when subtitles are missing.|映像に焼き付けた英語字幕。字幕が無いときに便利です。|Legendas gravadas na imagem, em inglês. Útil quando faltam legendas.|Sous-titres incrustés dans l’image, en anglais. Utile quand il en manque.|Sottotitoli impressi nell’immagine, in inglese. Utili quando mancano.|Ins Bild eingebrannte englische Untertitel. Praktisch, wenn welche fehlen.
Privada · Solo app|Private · App only|非公開・アプリ専用|Privada · Só no app|Privée · App uniquement|Privata · Solo app|Privat · Nur App
Anime, Películas y Series · Multi-audio y 4K|Anime, Movies & TV Shows · Multi-audio & 4K|アニメ・映画・TVシリーズ・マルチ音声＆4K|Anime, Filmes e Séries · Multi-áudio e 4K|Animés, Films et Séries · Multi-audio & 4K|Anime, Film e Serie · Multi-audio e 4K|Anime, Filme & Serien · Multi-Audio & 4K
Anime en Español Latino y Castellano · Máximo bitrate|Spanish Latino & Castilian Anime Dub · Best bitrate|スペイン語吹替アニメ・最高ビットレート|Anime dublado em espanhol · Melhor bitrate|Animés en espagnol · Meilleur débit|Anime doppiati in spagnolo · Miglior bitrate|Spanische Anime-Synchro · Beste Bitrate
Anime en Portugués (Brasil) · Máximo bitrate|Brazilian Portuguese Anime Dub · Best bitrate|ブラジルポルトガル語吹替アニメ・最高ビットレート|Anime dublado em Português (Brasil) · Máximo bitrate|Animés doublés en portugais (Brésil) · Meilleur débit|Anime doppiati in portoghese (Brasile) · Miglior bitrate|Brasilianisch-portugiesische Anime-Synchro · Beste Bitrate
Doblaje en Portugués (Brasil) · Máximo bitrate HLS|Portuguese (Brazil) Dub · Highest bitrate HLS|ポルトガル語（ブラジル）吹替・最高ビットレートHLS|Dublagem em Português (Brasil) · Maior bitrate HLS|Doublage portugais (Brésil) · Meilleur débit HLS|Doppiaggio portoghese (Brasile) · Massimo bitrate HLS|Brasilianisch-portugiesische Synchro · Höchste HLS-Bitrate
No disponible en Portugués (Brasil) para este episodio|Portuguese (Brazil) dub unavailable for this episode|このエピソードのポルトガル語（ブラジル）吹替はありません|Dublagem em português indisponível para este episódio|Doublage portugais (Brésil) indisponible pour cet épisode|Doppiaggio portoghese non disponibile per questo episodio|Brasilianisch-portugiesische Synchro für diese Folge nicht verfügbar
Importar add-on de RE:OTAKU Add-on / Extensión|Import RE:OTAKU Add-on Add-on / Extension|RE:OTAKU Add-onアドオン・拡張をインポート|Importar add-on do RE:OTAKU Add-on / Extensão|Importer un add-on RE:OTAKU Add-on / Extension|Importa add-on RE:OTAKU Add-on / Estensione|RE:OTAKU Add-on-Add-on / Erweiterung importieren
Ver directorio|Browse directory|ディレクトリを見る|Ver diretório|Voir le répertoire|Vedi directory|Verzeichnis ansehen
Pega un enlace manifest.json de RE:OTAKU Add-on (incluyendo fuentes 4K, AIOStreams o subtítulos). Las fuentes integradas de RE:OTAKU permanecen privadas.|Paste any RE:OTAKU Add-on manifest.json link (including 4K sources, AIOStreams, or subtitles). Built-in RE:OTAKU sources stay private.|RE:OTAKU Add-onのmanifest.jsonリンク（4K・AIOStreams・字幕など）を貼り付けます。RE:OTAKU内蔵ソースは非公開のままです。|Cole um link manifest.json do RE:OTAKU Add-on (incluindo fontes 4K, AIOStreams ou legendas). As fontes integradas do RE:OTAKU permanecem privadas.|Collez un lien manifest.json RE:OTAKU Add-on (y compris sources 4K, AIOStreams ou sous-titres). Les sources intégrées de RE:OTAKU restent privées.|Incolla un link manifest.json di RE:OTAKU Add-on (incluse fonti 4K, AIOStreams o sottotitoli). Le fonti integrate di RE:OTAKU restano private.|Füge einen RE:OTAKU Add-on-manifest.json-Link ein (inkl. 4K-Quellen, AIOStreams oder Untertitel). Integrierte RE:OTAKU-Quellen bleiben privat.
Importar|Import|インポート|Importar|Importer|Importa|Importieren
Importando add-on de RE:OTAKU Add-on…|Importing RE:OTAKU Add-on add-on…|RE:OTAKU Add-onアドオンを読み込み中…|Importando add-on do RE:OTAKU Add-on…|Importation de l’add-on RE:OTAKU Add-on…|Importazione add-on RE:OTAKU Add-on…|RE:OTAKU Add-on-Add-on wird importiert…
Servidores integrados (Privados)|Built-in servers (Private)|内蔵サーバー（非公開）|Servidores integrados (Privados)|Serveurs intégrés (Privés)|Server integrati (Privati)|Integrierte Server (Privat)
Doblaje en Español · Máximo bitrate HLS|Spanish Dub · Highest bitrate HLS|スペイン語吹替・最高ビットレートHLS|Dublagem em espanhol · Maior bitrate HLS|Doublage espagnol · Meilleur débit HLS|Doppiaggio spagnolo · Massimo bitrate HLS|Spanische Synchro · Höchste HLS-Bitrate
Sesión de AniList caducada|AniList sign-in expired|AniListのログイン期限切れ|Login do AniList expirado|Connexion AniList expirée|Accesso AniList scaduto|AniList-Anmeldung abgelaufen
Reconecta para seguir sincronizando tu lista y episodios.|Watched episodes and list changes stop syncing until you reconnect.|再接続するまで視聴済みエピソードとリストの同期が停止します。|Episódios assistidos e alterações na lista param de sincronizar até reconectar.|La synchronisation des épisodes et de votre liste est en pause jusqu’à la reconnexion.|La sincronizzazione di episodi e lista è sospesa finché non ti riconnetti.|Gesehene Folgen und Listenänderungen werden erst nach erneuter Verbindung synchronisiert.
Reconectar AniList|Reconnect AniList|AniListに再接続|Reconectar AniList|Reconnecter AniList|Riconnetti AniList|AniList neu verbinden
vistos|watched|視聴済み|assistidos|vus|visti|gesehen
Graba los subtítulos directamente sobre el vídeo en anime, películas y series.|Burns subtitles directly into the video frame for anime, movies, and series.|アニメ・映画・シリーズの映像フレームに字幕を直接焼き付けます。|Grava as legendas diretamente no vídeo em anime, filmes e séries.|Incruste les sous-titres directement sur la vidéo pour les animés, films et séries.|Imprime i sottotitoli direttamente sul video per anime, film e serie.|Brennt Untertitel direkt in das Videobild für Anime, Filme und Serien ein.
Controles y TV|Controls & TV|コントロールとTV|Controles e TV|Contrôles et TV|Controlli e TV|Steuerung & TV
Enviar a TV (Cast)|Cast to TV|テレビにキャスト|Transmitir para a TV|Diffuser sur TV|Trasmetti alla TV|Auf TV streamen
Muestra el botón de Cast en el reproductor para enviar a Smart TV o Chromecast.|Shows the Cast button in the player to stream to Smart TVs or Chromecast.|プレーヤーにキャストボタンを表示し、スマートTVやChromecastに送信します。|Mostra o botão Cast no player para transmitir para Smart TVs ou Chromecast.|Affiche le bouton Cast dans le lecteur pour diffuser vers une Smart TV ou Chromecast.|Mostra il pulsante Cast nel lettore per trasmettere a Smart TV o Chromecast.|Zeigt die Cast-Schaltfläche im Player für Smart-TVs oder Chromecast an.
Enviar a TV|Cast to TV|テレビにキャスト|Transmitir para a TV|Diffuser sur TV|Trasmetti alla TV|Auf TV streamen
Enviando a TV|Casting to TV|テレビに送信中|Transmitindo para a TV|Diffusion sur TV|Trasmissione alla TV|Übertragung auf TV
Enviando a TV…|Sending to TV…|テレビに送信中…|Enviando para a TV…|Envoi vers la TV…|Invio alla TV…|Wird an TV gesendet…
Conectado a|Connected to|接続済み:|Conectado a|Connecté à|Connesso a|Verbunden mit
Servidor local activo en tu Wi-Fi. Elige un televisor o abre el enlace en el navegador de tu TV:|Local cast server active on Wi-Fi. Pick a TV below or open the link in your TV browser:|Wi-Fi上でローカルキャストサーバーが稼働中です。下のテレビを選ぶか、TVブラウザでリンクを開いてください:|Servidor local ativo no Wi-Fi. Escolha uma TV abaixo ou abra o link no navegador da TV:|Serveur Cast local actif sur le Wi-Fi. Choisissez une TV ou ouvrez le lien sur le navigateur de votre TV :|Server Cast locale attivo sul Wi-Fi. Scegli una TV o apri il link nel browser della TV:|Lokaler Cast-Server im WLAN aktiv. Wähle einen Fernseher oder öffne den Link im TV-Browser:
Buscando televisores en tu red Wi-Fi…|Searching for TVs on your Wi-Fi network…|Wi-Fiネットワーク上のテレビを検索中…|Procurando TVs na sua rede Wi-Fi…|Recherche de TV sur votre réseau Wi-Fi…|Ricerca TV nella rete Wi-Fi…|Suche nach Fernsehern im WLAN…
No se detectaron TVs DLNA todavía. Puedes usar el enlace Wi-Fi, Cast del sistema o una app de TV.|No DLNA TVs detected yet. Use the Wi-Fi receiver link, System Cast, or an external TV app below.|DLNA対応TVがまだ見つかりません。Wi-Fiリンク、システムキャスト、または外部TVアプリをご利用ください。|Nenhuma TV DLNA detectada ainda. Use o link Wi-Fi, Cast do sistema ou um app externo.|Aucune TV DLNA détectée pour l’instant. Utilisez le lien Wi-Fi, le Cast système ou une app externe.|Nessuna TV DLNA rilevata ancora. Usa il link Wi-Fi, Cast di sistema o un’app TV esterna.|Noch keine DLNA-TVs gefunden. Nutze den WLAN-Link, System-Cast oder eine externe TV-App.
Pantalla inalámbrica / Chromecast|Wireless Display / Chromecast|ワイヤレスディスプレイ / Chromecast|Tela sem fio / Chromecast|Écran sans fil / Chromecast|Schermo wireless / Chromecast|Drahtlose Anzeige / Chromecast
Abrir en app de TV / Cast externa|Open in External TV / Cast App|外部TV / キャストアプリで開く|Abrir em app externo de TV / Cast|Ouvrir dans une app TV / Cast externe|Apri in app TV / Cast esterna|In externer TV- / Cast-App öffnen
Buscar dispositivos de nuevo|Scan for devices again|デバイスを再スキャン|Buscar dispositivos novamente|Rechercher des appareils|Cerca di nuovo dispositivi|Erneut nach Geräten suchen
Detener transmisión|Stop casting|キャストを停止|Parar transmissão|Arrêter la diffusion|Interrompi trasmissione|Übertragung beenden
Transmisión detenida|Casting stopped|キャストを停止しました|Transmissão interrompida|Diffusion arrêtée|Trasmissione interrotta|Übertragung gestoppt
Copiar|Copy|コピー|Copiar|Copier|Copia|Kopieren
Enlace copiado|Link copied|リンクをコピーしました|Link copiado|Lien copié|Link copiato|Link kopiert
Vibración y respuesta háptica|Haptics & Vibrations|触覚フィードバックとバイブレーション|Háptica e vibrações|Retour haptique et vibrations|Feedback aptico e vibrazioni|Haptik & Vibrationen
Respuesta háptica y vibraciones|Haptic feedback & vibrations|触覚フィードバックとバイブレーション|Feedback háptico e vibrações|Retour haptique et vibrations|Feedback aptico e vibrazioni|Haptisches Feedback & Vibrationen
Vibración táctil suave al tocar pestañas, botones y controles del reproductor.|Subtle tactile vibration when tapping tabs, buttons, and player controls.|タブ・ボタン・プレーヤー操作時に軽い振動フィードバックを返します。|Vibração tátil suave ao tocar em abas, botões e controles do player.|Légère vibration tactile lors des appuis sur onglets, boutons et contrôles.|Leggera vibrazione tattile al tocco di schede, pulsanti e controlli.|Sanfte Vibration beim Tippen auf Tabs, Tasten und Player-Steuerung.
Intensidad de vibración|Vibration intensity|振動の強さ|Intensidade da vibração|Intensité des vibrations|Intensità vibrazione|Vibrationsstärke
Fuerte|Strong|強|Forte|Forte|Forte|Stark
Banner de notificaciones|Notification Banner|通知バナー|Banner de notificações|Bannière de notifications|Banner di notifica|Benachrichtigungsbanner
Banner flotante personalizado|Custom notification banner|カスタム通知バナー|Banner de notificação personalizado|Bannière de notification personnalisée|Banner di notifica personalizzato|Benutzerdefiniertes Benachrichtigungsbanner
Muestra un aviso elegante en la parte superior cuando llegan episodios nuevos o eventos.|Shows a sleek floating banner at the top when new episodes or events arrive.|新しいエピソードやイベントが届いたときに画面上部にフローティングバナーを表示します。|Mostra um banner flutuante elegante no topo quando novos episódios ou eventos chegam.|Affiche une bannière flottante élégante en haut lors de nouveaux épisodes ou événements.|Mostra un elegante banner in alto all’arrivo di nuovi episodi o eventi.|Zeigt oben ein elegantes Banner an, wenn neue Folgen oder Ereignisse eintreffen.
Probar banner de notificación|Preview notification banner|通知バナーをプレビュー|Testar banner de notificação|Tester la bannière de notification|Anteprima banner di notifica|Benachrichtigungsbanner testen
Ver|Preview|プレビュー|Testar|Tester|Anteprima|Testen
Manhwa en tendencia|Trending Manhwa|トレンドのマンファ|Manhwa em alta|Manhwa tendance|Manhwa di tendenza|Manhwa im Trend
Manhwa de acción y fantasía|Action & Fantasy Manhwa|アクション＆ファンタジー マンファ|Manhwa de ação e fantasia|Manhwa action & fantasy|Manhwa azione e fantasy|Action- & Fantasy-Manhwa
Manhwa de romance|Romance Manhwa|ロマンス マンファ|Manhwa de romance|Manhwa romance|Manhwa romantici|Romantik-Manhwa
Manhwa mejor valorados|Top Rated Manhwa|高評価マンファ|Manhwa mais bem avaliados|Manhwa les mieux notés|Manhwa più votati|Bestbewertete Manhwa
Webtoons coreanos del momento|Hot Korean webtoons right now|今話題の韓国ウェブトゥーン|Webtoons coreanos em alta agora|Webtoons coréens populaires|Webtoon coreani del momento|Angesagte koreanische Webtoons
Combates, mazmorras y sistemas|Battles, dungeons & systems|バトル・ダンジョン・システム系|Batalhas, masmorras e sistemas|Combats, donjons et systèmes|Combattimenti, dungeon e sistemi|Kämpfe, Dungeons & Systeme
Drama, realeza y comedia romántica|Drama, royalty & rom-com|ドラマ・王宮・ラブコメ|Drama, realeza e comédia romântica|Drame, royauté et comédie romantique|Dramma, regalità e commedia romantica|Drama, Adel & Rom-Com
Los favoritos de la comunidad|Community favorites|コミュニティのお気に入り|Favoritos da comunidade|Favoris de la communauté|Preferiti dalla community|Community-Favoriten
Comedia y vida diaria|Comedy & Slice of Life|コメディ＆日常|Comédia e cotidiano|Comédie & Tranche de vie|Commedia e Slice of Life|Komödie & Slice of Life
Misterio y suspense|Mystery & Thriller|ミステリー＆スリラー|Mistério e suspense|Mystère & Thriller|Mistero e Thriller|Mystery & Thriller
Terror y psicológico|Horror & Psychological|ホラー＆サイコロジカル|Terror e psicológico|Horreur & Psychologique|Horror e psicologico|Horror & Psycho
Aventura|Adventure|アドベンチャー|Aventura|Aventure|Avventura|Abenteuer
Deportes|Sports|スポーツ|Esportes|Sports|Sport|Sport
Cargar más|Load more|もっと読み込む|Carregar mais|Charger plus|Carica altro|Mehr laden
Buscando…|Searching…|検索中…|Pesquisando…|Recherche…|Ricerca…|Suche…
El servidor tardó demasiado en responder.|The server took too long to respond.|サーバーの応答がタイムアウトしました。|O servidor demorou muito para responder.|Le serveur a mis trop de temps à répondre.|Il server ha impiegato troppo tempo a rispondere.|Der Server hat zu lange nicht geantwortet.
Todos|All|すべて|Todos|Tous|Tutti|Alle
Formato|Format|形式|Formato|Format|Formato|Format
Ordenar|Sort|並び替え|Ordenar|Trier|Ordina|Sortieren
Hardsub (subtítulos integrados)|Hardsub (burned-in subtitles)|ハードサブ（焼き付け字幕）|Hardsub (legendas embutidas)|Hardsub (sous-titres incrustés)|Hardsub (sottotitoli impressi)|Hardsub (eingebrannte Untertitel)
Hardsub activado|Hardsub on|ハードサブ オン|Hardsub ativado|Hardsub activé|Hardsub attivato|Hardsub an
Hardsub desactivado|Hardsub off|ハードサブ オフ|Hardsub desativado|Hardsub désactivé|Hardsub disattivato|Hardsub aus
Cargar subtítulo (.srt / .vtt / .ass)|Load subtitle file (.srt / .vtt / .ass)|字幕ファイルを読み込む (.srt / .vtt / .ass)|Carregar legenda (.srt / .vtt / .ass)|Charger un sous-titre (.srt / .vtt / .ass)|Carica sottotitoli (.srt / .vtt / .ass)|Untertiteldatei laden (.srt / .vtt / .ass)
Subtítulo propio|Custom subtitle|カスタム字幕|Legenda personalizada|Sous-titre personnalisé|Sottotitoli personalizzati|Eigener Untertitel
Subtítulos cargados|Subtitles loaded|字幕を読み込みました|Legendas carregadas|Sous-titres chargés|Sottotitoli caricati|Untertitel geladen
No se encontraron subtítulos válidos en el archivo|No valid subtitles found in file|ファイルに有効な字幕が見つかりませんでした|Nenhuma legenda válida encontrada no arquivo|Aucun sous-titre valide trouvé dans le fichier|Nessun sottotitolo valido trovato nel file|Keine gültigen Untertitel in der Datei gefunden
No se pudo leer el archivo de subtítulos|Could not read subtitle file|字幕ファイルを読み込めませんでした|Não foi possível ler o arquivo de legenda|Impossible de lire le fichier de sous-titres|Impossibile leggere il file dei sottotitoli|Untertiteldatei konnte nicht gelesen werden
Verificación de edad requerida|Age verification required|年齢確認が必要です|Verificação de idade necessária|Vérification de l’âge requise|Verifica dell’età richiesta|Altersverifizierung erforderlich
Esta sección contiene contenido anime para adultos (18+) y está completamente aislada del resto de RE:OTAKU. Confirma que eres mayor de edad para continuar.|This section contains adult (18+) anime content and is completely isolated from the rest of RE:OTAKU. Confirm you are 18 or older to continue.|このセクションには成人向け（18歳以上）のアニメコンテンツが含まれ、RE:OTAKUの他のセクションとは完全に分離されています。続行するには18歳以上であることを確認してください。|Esta seção contém conteúdo anime adulto (18+) e é totalmente isolada do resto do RE:OTAKU. Confirme que você tem 18 anos ou mais para continuar.|Cette section contient du contenu anime pour adultes (18+) et est totalement isolée du reste de RE:OTAKU. Confirmez que vous avez 18 ans ou plus pour continuer.|Questa sezione contiene contenuti anime per adulti (18+) ed è completamente isolata dal resto di RE:OTAKU. Conferma di avere almeno 18 anni per continuare.|Dieser Bereich enthält Anime-Inhalte für Erwachsene (18+) und ist vollständig vom Rest von RE:OTAKU getrennt. Bestätige, dass du mindestens 18 Jahre alt bist, um fortzufahren.
Soy mayor de 18 años · Entrar|I am 18 or older · Enter|18歳以上です · 入る|Tenho 18 anos ou mais · Entrar|J’ai 18 ans ou plus · Entrer|Ho almeno 18 anni · Entra|Ich bin 18 oder älter · Eintreten
Volver al inicio|Back to home|ホームに戻る|Voltar ao início|Retour à l’accueil|Torna alla home|Zurück zur Startseite
Buscar en Hentai|Search Hentai|ヘンタイを検索|Pesquisar em Hentai|Rechercher dans Hentai|Cerca in Hentai|In Hentai suchen
Salir|Exit|終了|Sair|Quitter|Esci|Beenden
Traducir subtítulos|Translate subtitles|字幕を翻訳|Traduzir legendas|Traduire les sous-titres|Traduci sottotitoli|Untertitel übersetzen
Todos los idiomas|All languages|すべての言語|Todos os idiomas|Toutes les langues|Tutte le lingue|Alle Sprachen
Tipo|Type|種類|Tipo|Type|Tipo|Typ
No disponible en Hindi para este episodio|Hindi dub unavailable for this episode|このエピソードのヒンディー語吹替はありません|Dublagem em hindi indisponível para este episódio|Doublage hindi indisponible pour cet épisode|Doppiaggio hindi non disponibile per questo episodio|Hindi-Synchronisation für diese Folge nicht verfügbar
títulos|titles|作品|títulos|titres|titoli|Titel
Películas nuevas|New movies|新作映画|Filmes novos|Nouveaux films|Nuovi film|Neue Filme
Saga|Saga|サーガ|Saga|Saga|Saga|Saga
Crimen|Crime|クライム|Crime|Crime|Crimine|Krimi
Suspense|Thriller|スリラー|Suspense|Thriller|Thriller|Thriller
Familia|Family|ファミリー|Família|Famille|Famiglia|Familie
Documental|Documentary|ドキュメンタリー|Documentário|Documentaire|Documentario|Dokumentation
Historia|History|歴史|História|Histoire|Storia|Geschichte
Guerra|War|戦争|Guerra|Guerre|Guerra|Krieg
Animación|Animation|アニメーション|Animação|Animation|Animazione|Animation
Política de privacidad|Privacy policy|プライバシーポリシー|Política de privacidade|Politique de confidentialité|Informativa sulla privacy|Datenschutzerklärung
Mantén pulsado para borrar el historial|Hold to clear history|長押しで履歴を削除|Segure para limpar o histórico|Maintiens pour effacer l’historique|Tieni premuto per cancellare la cronologia|Gedrückt halten, um den Verlauf zu löschen
Reiniciar ahora|Restart now|今すぐ再起動|Reiniciar agora|Redémarrer maintenant|Riavvia ora|Jetzt neu starten
Fuentes oficiales de manga muy pronto|Official manga sources coming soon|公式マンガソースは近日公開|Fontes oficiais de mangá em breve|Sources manga officielles bientôt|Fonti manga ufficiali in arrivo|Offizielle Manga-Quellen bald verfügbar
Fuentes oficiales de manga muy pronto.|Official manga sources coming soon.|公式マンガソースは近日公開です。|Fontes oficiais de mangá em breve.|Sources manga officielles bientôt.|Fonti manga ufficiali in arrivo.|Offizielle Manga-Quellen bald verfügbar.
Mientras tanto, puedes añadir tus propias fuentes.|Meanwhile, you can add your own sources.|それまでは自分でソースを追加できます。|Enquanto isso, você pode adicionar suas próprias fontes.|En attendant, tu peux ajouter tes propres sources.|Nel frattempo puoi aggiungere le tue fonti.|Bis dahin kannst du eigene Quellen hinzufügen.
Subtítulos por episodio|Subtitles by episode|エピソードごとの字幕|Legendas por episódio|Sous-titres par épisode|Sottotitoli per episodio|Untertitel pro Folge
Algunos episodios todavía no traen subtítulos en tu idioma. Cuando faltan, se muestran en inglés. Estamos trabajando en ello.|Some episodes don’t have subtitles in your language yet. When they’re missing, they show in English. We’re working on it.|一部のエピソードはまだあなたの言語の字幕がありません。ない場合は英語で表示されます。対応を進めています。|Alguns episódios ainda não têm legendas no seu idioma. Quando faltam, aparecem em inglês. Estamos trabalhando nisso.|Certains épisodes n’ont pas encore de sous-titres dans ta langue. S’ils manquent, ils s’affichent en anglais. Nous y travaillons.|Alcuni episodi non hanno ancora i sottotitoli nella tua lingua. Quando mancano, compaiono in inglese. Ci stiamo lavorando.|Einige Folgen haben noch keine Untertitel in deiner Sprache. Fehlen sie, erscheinen sie auf Englisch. Wir arbeiten daran.
Algunos episodios solo tienen subtítulos en inglés. Si tienes problemas de audio o subtítulos, abre Idiomas.|Some episodes only have English subtitles. If audio or subtitles give you trouble, open Languages.|英語字幕のみのエピソードがあります。音声や字幕に問題がある場合は「言語」を開いてください。|Alguns episódios só têm legendas em inglês. Se tiver problemas de áudio ou legendas, abra Idiomas.|Certains épisodes n’ont que des sous-titres anglais. En cas de souci d’audio ou de sous-titres, ouvre Langues.|Alcuni episodi hanno solo sottotitoli in inglese. Se hai problemi con audio o sottotitoli, apri Lingue.|Einige Folgen haben nur englische Untertitel. Bei Problemen mit Ton oder Untertiteln öffne Sprachen.
No hemos encontrado este título.|We couldn’t find this title.|この作品が見つかりませんでした。|Não encontramos este título.|Nous n’avons pas trouvé ce titre.|Non abbiamo trovato questo titolo.|Wir konnten diesen Titel nicht finden.
Importar tu lista|Import your list|リストをインポート|Importar sua lista|Importer ta liste|Importa la tua lista|Deine Liste importieren
Añade series a tu biblioteca de RE:OTAKU desde una lista pública de AniList o un archivo.|Add shows to your RE:OTAKU library from a public AniList list or a file.|公開中のAniListリストまたはファイルからRE:OTAKUライブラリに作品を追加します。|Adicione séries à sua biblioteca do RE:OTAKU a partir de uma lista pública do AniList ou de um arquivo.|Ajoute des séries à ta bibliothèque RE:OTAKU depuis une liste AniList publique ou un fichier.|Aggiungi serie alla tua libreria RE:OTAKU da una lista pubblica di AniList o da un file.|Füge Serien aus einer öffentlichen AniList-Liste oder einer Datei zu deiner RE:OTAKU-Bibliothek hinzu.
Escribe el nombre de usuario de una lista pública.|Enter the username of a public list.|公開リストのユーザー名を入力してください。|Digite o nome de usuário de uma lista pública.|Saisis le nom d’utilisateur d’une liste publique.|Inserisci il nome utente di una lista pubblica.|Gib den Benutzernamen einer öffentlichen Liste ein.
Nombre de usuario|Username|ユーザー名|Nome de usuário|Nom d’utilisateur|Nome utente|Benutzername
Importar|Import|インポート|Importar|Importer|Importa|Importieren
Importar archivo|Import a file|ファイルをインポート|Importar arquivo|Importer un fichier|Importa un file|Datei importieren
Exportación de MyAnimeList (.xml o .xml.gz) o copia de RE:OTAKU (.json).|MyAnimeList export (.xml or .xml.gz) or a RE:OTAKU backup (.json).|MyAnimeListのエクスポート（.xml / .xml.gz）またはRE:OTAKUのバックアップ（.json）。|Exportação do MyAnimeList (.xml ou .xml.gz) ou cópia do RE:OTAKU (.json).|Export MyAnimeList (.xml ou .xml.gz) ou sauvegarde RE:OTAKU (.json).|Esportazione di MyAnimeList (.xml o .xml.gz) o copia di RE:OTAKU (.json).|MyAnimeList-Export (.xml oder .xml.gz) oder RE:OTAKU-Sicherung (.json).
Elegir archivo|Choose file|ファイルを選択|Escolher arquivo|Choisir un fichier|Scegli file|Datei auswählen
Leyendo archivo…|Reading file…|ファイルを読み込み中…|Lendo arquivo…|Lecture du fichier…|Lettura del file…|Datei wird gelesen…
Leyendo tu exportación de MyAnimeList…|Reading your MyAnimeList export…|MyAnimeListのエクスポートを読み込み中…|Lendo sua exportação do MyAnimeList…|Lecture de ton export MyAnimeList…|Lettura dell’esportazione di MyAnimeList…|Dein MyAnimeList-Export wird gelesen…
No se pudo importar la lista. El archivo supera los 5 MB.|Couldn’t import the list. The file is larger than 5 MB.|リストをインポートできませんでした。ファイルが5MBを超えています。|Não foi possível importar a lista. O arquivo passa de 5 MB.|Impossible d’importer la liste. Le fichier dépasse 5 Mo.|Impossibile importare la lista. Il file supera i 5 MB.|Liste konnte nicht importiert werden. Die Datei ist größer als 5 MB.
No se pudo importar la lista. El archivo está vacío o supera 12 MB.|Couldn’t import the list. The file is empty or larger than 12 MB.|リストをインポートできませんでした。ファイルが空か12MBを超えています。|Não foi possível importar a lista. O arquivo está vazio ou passa de 12 MB.|Impossible d’importer la liste. Le fichier est vide ou dépasse 12 Mo.|Impossibile importare la lista. Il file è vuoto o supera i 12 MB.|Liste konnte nicht importiert werden. Die Datei ist leer oder größer als 12 MB.
Centro|Center|センター|Central|Centre|Centro|Zentrale
Estamos preparando un lector completo: capítulos, modo vertical para manhwa y tu progreso sincronizado con AniList.|We’re building a full reader: chapters, a vertical mode for manhwa, and your progress synced to AniList.|チャプター、縦読みモード、AniList との進捗同期を備えたリーダーを準備中です。|Estamos preparando um leitor completo: capítulos, modo vertical para manhwa e seu progresso sincronizado com o AniList.|Nous préparons un lecteur complet : chapitres, mode vertical pour les manhwa et progression synchronisée avec AniList.|Stiamo preparando un lettore completo: capitoli, modalità verticale per i manhwa e progressi sincronizzati con AniList.|Wir bauen einen vollständigen Reader: Kapitel, ein vertikaler Modus für Manhwa und dein Fortschritt synchron mit AniList.
Quitar del historial|Remove from history|履歴から削除|Remover do histórico|Retirer de l’historique|Rimuovi dalla cronologia|Aus dem Verlauf entfernen
Quitar de favoritas|Remove from favourites|お気に入りから削除|Remover dos favoritos|Retirer des favoris|Rimuovi dai preferiti|Aus Favoriten entfernen
Quitar de favoritos|Remove from favourites|お気に入りから削除|Remover dos favoritos|Retirer des favoris|Rimuovi dai preferiti|Aus Favoriten entfernen
Quitar la foto|Remove photo|写真を削除|Remover foto|Retirer la photo|Rimuovi la foto|Foto entfernen
Quitar de la carpeta|Remove from folder|フォルダから削除|Remover da pasta|Retirer du dossier|Rimuovi dalla cartella|Aus dem Ordner entfernen
Quitar de fijados|Unpin|固定を解除|Desafixar|Désépingler|Rimuovi dai fissati|Lösen
Perfil de gustos|Taste profile|好みのプロフィール|Perfil de gostos|Profil de goûts|Profilo dei gusti|Geschmacksprofil
https://media.tu-servidor.com/{anilist}/{episode}/{lang}/source.json|https://media.your-server.com/{anilist}/{episode}/{lang}/source.json|https://media.your-server.com/{anilist}/{episode}/{lang}/source.json|https://media.seu-servidor.com/{anilist}/{episode}/{lang}/source.json|https://media.votre-serveur.com/{anilist}/{episode}/{lang}/source.json|https://media.tuo-server.com/{anilist}/{episode}/{lang}/source.json|https://media.dein-server.com/{anilist}/{episode}/{lang}/source.json
RE:OTAKU — Inicio|RE:OTAKU — Home|RE:OTAKU — ホーム|RE:OTAKU — Início|RE:OTAKU — Accueil|RE:OTAKU — Home|RE:OTAKU — Start
Inicio de RE:OTAKU|RE:OTAKU home|RE:OTAKU ホーム|Início do RE:OTAKU|Accueil RE:OTAKU|Home di RE:OTAKU|RE:OTAKU-Startseite
Chat en directo|Live chat|ライブチャット|Chat ao vivo|Chat en direct|Chat dal vivo|Live-Chat
Menú|Menu|メニュー|Menu|Menu|Menu|Menü
Tendencias de hoy|Trending today|今日のトレンド|Em alta hoje|Tendances du jour|Di tendenza oggi|Heute im Trend
Cerrar sinopsis|Close synopsis|あらすじを閉じる|Fechar sinopse|Fermer le synopsis|Chiudi la trama|Inhaltsangabe schließen
Navegación|Navigation|ナビゲーション|Navegação|Navigation|Navigazione|Navigation
Minutos vistos por día|Minutes watched per day|1日の視聴時間（分）|Minutos assistidos por dia|Minutes regardées par jour|Minuti guardati al giorno|Minuten pro Tag geschaut
Secciones de ajustes|Settings sections|設定のセクション|Seções de configurações|Sections des paramètres|Sezioni delle impostazioni|Einstellungsbereiche
Color del tema personalizado|Custom theme colour|カスタムテーマの色|Cor do tema personalizado|Couleur du thème personnalisé|Colore del tema personalizzato|Eigene Designfarbe
Carmesí|Crimson|クリムゾン|Carmesim|Cramoisi|Cremisi|Karmesin
Océano|Ocean|オーシャン|Oceano|Océan|Oceano|Ozean
Orquídea|Orchid|オーキッド|Orquídea|Orchidée|Orchidea|Orchidee
Último episodio visto|Last episode watched|最後に見たエピソード|Último episódio assistido|Dernier épisode regardé|Ultimo episodio visto|Zuletzt gesehene Folge
Páginas de episodios|Episode pages|エピソードのページ|Páginas de episódios|Pages d’épisodes|Pagine degli episodi|Folgenseiten
Seguir viendo los créditos|Keep watching the credits|エンドクレジットを見続ける|Continuar vendo os créditos|Continuer à regarder le générique|Continua a guardare i titoli di coda|Abspann weiter ansehen
Información del episodio|Episode information|エピソード情報|Informações do episódio|Informations sur l’épisode|Informazioni sull’episodio|Folgeninfos
Opciones de reproducción|Playback options|再生オプション|Opções de reprodução|Options de lecture|Opzioni di riproduzione|Wiedergabeoptionen
Silenciar|Mute|ミュート|Silenciar|Couper le son|Disattiva audio|Stummschalten
Pistas de audio|Audio tracks|音声トラック|Faixas de áudio|Pistes audio|Tracce audio|Audiospuren
Ajustes del reproductor|Player settings|プレーヤーの設定|Configurações do player|Paramètres du lecteur|Impostazioni del player|Player-Einstellungen
Imagen en imagen|Picture in picture|ピクチャー・イン・ピクチャー|Picture-in-picture|Image dans l’image|Picture in picture|Bild im Bild
Idioma de las voces|Voice language|音声の言語|Idioma das vozes|Langue des voix|Lingua delle voci|Sprache der Stimmen
Idioma del texto en pantalla|On-screen text language|画面上の文字の言語|Idioma do texto na tela|Langue du texte à l’écran|Lingua del testo a schermo|Sprache des Bildschirmtexts
Servidor de vídeo|Video server|動画サーバー|Servidor de vídeo|Serveur vidéo|Server video|Videoserver
Controles del reproductor|Player controls|プレーヤーの操作|Controles do player|Commandes du lecteur|Controlli del player|Player-Steuerung
Tamaño del reproductor|Player size|プレーヤーのサイズ|Tamanho do player|Taille du lecteur|Dimensione del player|Playergröße
Tipo de pista|Track type|トラックの種類|Tipo de faixa|Type de piste|Tipo di traccia|Spurtyp
Cerrar aviso|Close notice|お知らせを閉じる|Fechar aviso|Fermer l’avis|Chiudi avviso|Hinweis schließen
Aviso de reproducción|Playback notice|再生に関するお知らせ|Aviso de reprodução|Avis de lecture|Avviso di riproduzione|Wiedergabehinweis
Inicia sesión para comentar|Sign in to comment|コメントするにはログイン|Entre para comentar|Connectez-vous pour commenter|Accedi per commentare|Zum Kommentieren anmelden
Sube un GIF o una imagen desde tu dispositivo|Upload a GIF or image from your device|端末からGIFや画像をアップロード|Envie um GIF ou imagem do seu aparelho|Importez un GIF ou une image depuis votre appareil|Carica una GIF o un’immagine dal dispositivo|GIF oder Bild vom Gerät hochladen
Avisarme de nuevos episodios|Notify me of new episodes|新しいエピソードを通知|Avisar sobre novos episódios|M’avertir des nouveaux épisodes|Avvisami dei nuovi episodi|Bei neuen Folgen benachrichtigen
Compartir|Share|共有|Compartilhar|Partager|Condividi|Teilen
Ver tráiler en YouTube|Watch the trailer on YouTube|YouTube で予告編を見る|Ver trailer no YouTube|Voir la bande-annonce sur YouTube|Guarda il trailer su YouTube|Trailer auf YouTube ansehen
Tráiler|Trailer|予告編|Trailer|Bande-annonce|Trailer|Trailer
RE:OTAKU no aloja ningún archivo multimedia: los episodios se reproducen desde servicios de terceros.|RE:OTAKU hosts no media files: episodes play from third-party services.|RE:OTAKU はメディアファイルを一切ホストしていません。エピソードは第三者のサービスから再生されます。|O RE:OTAKU não hospeda nenhum arquivo de mídia: os episódios são reproduzidos a partir de serviços de terceiros.|RE:OTAKU n’héberge aucun fichier multimédia : les épisodes sont lus depuis des services tiers.|RE:OTAKU non ospita alcun file multimediale: gli episodi vengono riprodotti da servizi di terze parti.|RE:OTAKU hostet keine Mediendateien: Folgen werden von Drittanbietern abgespielt.
Usar add-ons|Use add-ons|アドオンを使う|Usar add-ons|Utiliser les add-ons|Usa gli add-on|Add-ons verwenden
Desactivado: solo la fuente de RE:OTAKU, la más rápida. Activado: tus add-ons añaden vídeos y subtítulos.|Off: only RE:OTAKU’s own source, the fastest. On: your add-ons add videos and subtitles.|オフ：最速の RE:OTAKU 独自ソースのみ。オン：アドオンが動画と字幕を追加します。|Desligado: só a fonte do RE:OTAKU, a mais rápida. Ligado: seus add-ons adicionam vídeos e legendas.|Désactivé : seulement la source de RE:OTAKU, la plus rapide. Activé : vos add-ons ajoutent vidéos et sous-titres.|Disattivato: solo la fonte di RE:OTAKU, la più veloce. Attivato: i tuoi add-on aggiungono video e sottotitoli.|Aus: nur die eigene Quelle von RE:OTAKU, die schnellste. An: deine Add-ons liefern Videos und Untertitel.
Buscando en ReotakuSubtitles…|Searching ReotakuSubtitles…|ReotakuSubtitles を検索中…|Buscando no ReotakuSubtitles…|Recherche sur ReotakuSubtitles…|Cerco su ReotakuSubtitles…|Suche bei ReotakuSubtitles …
descargas|downloads|ダウンロード|downloads|téléchargements|download|Downloads
Add-ons|Add-ons|アドオン|Add-ons|Add-ons|Add-on|Add-ons
Vídeos|Videos|動画|Vídeos|Vidéos|Video|Videos
Catálogos|Catalogs|カタログ|Catálogos|Catalogues|Cataloghi|Kataloge
Usar mis addons primero al reproducir|Use my addons first when playing|再生時にアドオンを優先する|Usar meus addons primeiro ao reproduzir|Utiliser mes addons en premier|Usa prima i miei addon|Beim Abspielen zuerst meine Add-ons nutzen
Añade un addon y sus vídeos y subtítulos aparecerán en el reproductor de cada episodio.|Add an addon and its videos and subtitles show up in every episode's player.|アドオンを追加すると、その動画と字幕が各エピソードのプレーヤーに表示されます。|Adicione um addon e os vídeos e legendas dele aparecem no player de cada episódio.|Ajoutez un addon : ses vidéos et sous-titres apparaîtront dans le lecteur de chaque épisode.|Aggiungi un addon e i suoi video e sottotitoli compariranno nel player di ogni episodio.|Füge ein Add-on hinzu, dann erscheinen seine Videos und Untertitel im Player jeder Folge.
Añadir por enlace|Add by link|リンクで追加|Adicionar por link|Ajouter par lien|Aggiungi tramite link|Per Link hinzufügen
Para AIOStreams y otros addons que se configuran: configúralo en su web, copia tu enlace del manifiesto y pégalo aquí.|For AIOStreams and other addons you configure: set it up on its website, copy your manifest link and paste it here.|AIOStreams など設定が必要なアドオンは、サイトで設定してマニフェストのリンクをコピーし、ここに貼ってください。|Para o AIOStreams e outros addons configuráveis: configure no site dele, copie seu link do manifesto e cole aqui.|Pour AIOStreams et les autres addons à configurer : configurez-le sur son site, copiez votre lien de manifeste et collez-le ici.|Per AIOStreams e altri addon da configurare: configuralo sul suo sito, copia il link del manifesto e incollalo qui.|Für AIOStreams und andere einrichtbare Add-ons: auf deren Website einrichten, Manifest-Link kopieren und hier einfügen.
Buscar addons|Search addons|アドオンを検索|Buscar addons|Chercher des addons|Cerca addon|Add-ons suchen
Buscar por nombre: subtítulos, YouTube…|Search by name: subtitles, YouTube…|名前で検索：字幕、YouTube…|Buscar por nome: legendas, YouTube…|Chercher par nom : sous-titres, YouTube…|Cerca per nome: sottotitoli, YouTube…|Nach Namen suchen: Untertitel, YouTube …
Cargando el directorio…|Loading the directory…|ディレクトリを読み込み中…|Carregando o diretório…|Chargement de l’annuaire…|Caricamento della directory…|Verzeichnis wird geladen …
Añadido|Added|追加済み|Adicionado|Ajouté|Aggiunto|Hinzugefügt
Necesita configuración|Needs setup|設定が必要|Precisa de configuração|À configurer|Da configurare|Einrichtung nötig
No se pudo cargar el directorio. Puedes añadir addons por enlace.|Couldn't load the directory. You can add addons by link.|ディレクトリを読み込めませんでした。リンクでアドオンを追加できます。|Não foi possível carregar o diretório. Você pode adicionar addons por link.|Impossible de charger l’annuaire. Vous pouvez ajouter des addons par lien.|Impossibile caricare la directory. Puoi aggiungere addon tramite link.|Verzeichnis konnte nicht geladen werden. Du kannst Add-ons per Link hinzufügen.
Tu valoración|Your rating|あなたの評価|Sua avaliação|Votre note|Il tuo voto|Deine Bewertung
Sin valorar|Not rated|未評価|Sem avaliação|Pas noté|Non votato|Nicht bewertet
Ver la ficha completa|See full details|詳細を見る|Ver ficha completa|Voir la fiche complète|Vedi la scheda completa|Alle Details ansehen
Valora este anime|Rate this anime|このアニメを評価|Avalie este anime|Notez cet anime|Vota questo anime|Bewerte diesen Anime
No me gustó|Didn't like it|好きではない|Não gostei|Je n’ai pas aimé|Non mi è piaciuto|Hat mir nicht gefallen
Regular|So-so|まあまあ|Mais ou menos|Moyen|Così così|Mittelmäßig
Está bien|It's good|良い|É bom|C’est bien|Carino|Ganz gut
Me gustó mucho|Loved it|とても良い|Adorei|J’ai adoré|Mi è piaciuto molto|Hat mir sehr gefallen
Obra maestra|Masterpiece|傑作|Obra-prima|Chef-d’œuvre|Capolavoro|Meisterwerk
Serie corta|Short series|ショートシリーズ|Série curta|Série courte|Serie breve|Kurzserie
episodio|episode|話|episódio|épisode|episodio|Folge
Porque te gusta|Because you like|好きなジャンル：|Porque você curte|Parce que vous aimez|Perché ti piace|Weil du magst
y|and|と|e|et|e|und
Otros títulos que les gustaron a sus fans|Other shows its fans liked|このファンが好きな作品|Outros títulos que os fãs curtiram|D’autres titres que ses fans ont aimés|Altri titoli che sono piaciuti ai fan|Andere Titel, die Fans gefallen haben
Recomendaciones que aún no están en tu biblioteca|Picks that aren't in your library yet|まだライブラリにないおすすめ|Recomendações que ainda não estão na sua biblioteca|Des suggestions pas encore dans votre bibliothèque|Consigli non ancora nella tua libreria|Empfehlungen, die noch nicht in deiner Bibliothek sind
Un título popular que aún no has visto|A popular show you haven't seen yet|まだ見ていない人気作品|Um título popular que você ainda não viu|Un titre populaire que vous n’avez pas encore vu|Un titolo popolare che non hai ancora visto|Ein beliebter Titel, den du noch nicht gesehen hast
No es una fuente de manga ni de anime.|This isn't a manga or anime source.|マンガやアニメのソースではありません。|Não é uma fonte de mangá nem de anime.|Ce n’est pas une source de manga ni d’anime.|Non è una fonte di manga né di anime.|Das ist keine Manga- oder Anime-Quelle.
Es una fuente de catálogo de Seanime, que solo funciona en Seanime.|It's a Seanime catalog source, which only works in Seanime.|Seanime のカタログソースで、Seanime でしか動きません。|É uma fonte de catálogo do Seanime, que só funciona no Seanime.|C’est une source de catalogue Seanime, qui ne fonctionne que dans Seanime.|È una fonte di catalogo di Seanime, che funziona solo in Seanime.|Das ist eine Seanime-Katalogquelle, die nur in Seanime funktioniert.
Es un plugin de Seanime, que solo funciona en Seanime.|It's a Seanime plugin, which only works in Seanime.|Seanime のプラグインで、Seanime でしか動きません。|É um plugin do Seanime, que só funciona no Seanime.|C’est un plugin Seanime, qui ne fonctionne que dans Seanime.|È un plugin di Seanime, che funziona solo in Seanime.|Das ist ein Seanime-Plugin, das nur in Seanime funktioniert.
Es un proveedor de torrents de Seanime, que solo funciona en Seanime.|It's a Seanime torrent provider, which only works in Seanime.|Seanime のトレントプロバイダーで、Seanime でしか動きません。|É um provedor de torrents do Seanime, que só funciona no Seanime.|C’est un fournisseur de torrents Seanime, qui ne fonctionne que dans Seanime.|È un provider di torrent di Seanime, che funziona solo in Seanime.|Das ist ein Seanime-Torrent-Anbieter, der nur in Seanime funktioniert.
Añade fuentes de anime, películas, series y manga, o addons de vídeo, por enlace. Cada fuente funciona aislada: solo puede conectarse a sus propias webs y nunca ve tu cuenta.|Add anime, movie, TV show and manga sources, or video addons, by link. Each source runs isolated: it can only reach its own websites and never sees your account.|アニメ・映画・TVシリーズ・マンガのソースや動画アドオンをリンクで追加できます。各ソースは隔離されて動き、自分のサイトにしか接続できず、あなたのアカウントは見えません。|Adicione fontes de anime, filmes, séries e mangá, ou addons de vídeo, por link. Cada fonte roda isolada: só acessa os próprios sites e nunca vê sua conta.|Ajoutez des sources d’anime, films, séries et manga, ou des addons vidéo, par lien. Chaque source est isolée : elle ne peut joindre que ses propres sites et ne voit jamais votre compte.|Aggiungi fonti di anime, film, serie TV e manga, o addon video, tramite link. Ogni fonte è isolata: può raggiungere solo i propri siti e non vede mai il tuo account.|Füge Anime-, Film-, Serien- und Manga-Quellen oder Video-Add-ons per Link hinzu. Jede Quelle läuft isoliert: Sie erreicht nur ihre eigenen Websites und sieht nie dein Konto.
Solo funciona en Seanime|Only works in Seanime|Seanime 専用|Só funciona no Seanime|Fonctionne seulement dans Seanime|Funziona solo in Seanime|Funktioniert nur in Seanime
Ver|View|見る|Ver|Voir|Vedi|Ansehen
Enlace de una fuente o de una lista (.json)|Link to a source or a list (.json)|ソースまたはリストのリンク (.json)|Link de uma fonte ou de uma lista (.json)|Lien d’une source ou d’une liste (.json)|Link di una fonte o di una lista (.json)|Link zu einer Quelle oder Liste (.json)
¿Qué enlaces funcionan?|Which links work?|どのリンクが使える？|Quais links funcionam?|Quels liens fonctionnent ?|Quali link funzionano?|Welche Links funktionieren?
Explorar listas|Browse lists|リストを見る|Explorar listas|Parcourir les listes|Esplora le liste|Listen durchsuchen
Buscar en tus listas|Search your lists|リスト内を検索|Buscar nas suas listas|Chercher dans vos listes|Cerca nelle tue liste|In deinen Listen suchen
Mostrar también las que no funcionan aquí|Also show the ones that don't work here|ここで使えないものも表示|Mostrar também as que não funcionam aqui|Afficher aussi celles qui ne fonctionnent pas ici|Mostra anche quelle che qui non funzionano|Auch die anzeigen, die hier nicht funktionieren
Nada coincide.|Nothing matches.|一致するものがありません。|Nada corresponde.|Aucun résultat.|Nessun risultato.|Keine Treffer.
Pega el enlace de una lista de fuentes (un .json con varias) y quedará guardada aquí para buscar en ella.|Paste the link to a list of sources (a .json with several) and it's saved here so you can search it.|ソースのリスト（複数入りの .json）のリンクを貼ると、ここに保存されて検索できます。|Cole o link de uma lista de fontes (um .json com várias) e ela fica salva aqui para você buscar nela.|Collez le lien d’une liste de sources (un .json qui en contient plusieurs) : elle sera enregistrée ici pour y chercher.|Incolla il link di una lista di fonti (un .json con più fonti) e resterà salvata qui per cercarci dentro.|Füge den Link zu einer Quellenliste ein (eine .json mit mehreren Quellen). Sie wird hier gespeichert, damit du darin suchen kannst.
Lista guardada:|List saved:|リストを保存しました：|Lista salva:|Liste enregistrée :|Lista salvata:|Liste gespeichert:
fuentes que funcionan aquí.|sources that work here.|件がここで使えます。|fontes que funcionam aqui.|sources qui fonctionnent ici.|fonti che funzionano qui.|Quellen funktionieren hier.
Addons|Addons|アドオン|Addons|Addons|Addon|Add-ons
Addons de vídeo|Video addons|動画アドオン|Addons de vídeo|Addons vidéo|Addon video|Video-Add-ons
Compatibles con el formato de RE:OTAKU Add-on, como AIOStreams. Configura el addon en su web, copia tu enlace del manifiesto y pégalo aquí. Sus vídeos aparecen en «Más fuentes» en cada episodio.|Compatible with the RE:OTAKU Add-on format, like AIOStreams. Set the addon up on its website, copy your manifest link and paste it here. Its videos show up under "More sources" on every episode.|AIOStreams など RE:OTAKU Add-on 形式のアドオンに対応。アドオンのサイトで設定し、マニフェストのリンクをコピーしてここに貼ってください。動画は各エピソードの「その他のソース」に表示されます。|Compatíveis com o formato do RE:OTAKU Add-on, como o AIOStreams. Configure o addon no site dele, copie seu link do manifesto e cole aqui. Os vídeos aparecem em "Mais fontes" em cada episódio.|Compatibles avec le format RE:OTAKU Add-on, comme AIOStreams. Configurez l’addon sur son site, copiez votre lien de manifeste et collez-le ici. Ses vidéos apparaissent dans « Plus de sources » sur chaque épisode.|Compatibili con il formato RE:OTAKU Add-on, come AIOStreams. Configura l’addon sul suo sito, copia il tuo link del manifesto e incollalo qui. I suoi video compaiono in «Altre fonti» in ogni episodio.|Kompatibel mit dem RE:OTAKU Add-on-Format, zum Beispiel AIOStreams. Richte das Add-on auf seiner Website ein, kopiere deinen Manifest-Link und füge ihn hier ein. Seine Videos erscheinen bei jeder Folge unter „Weitere Quellen“.
Enlace del manifiesto del addon|Addon manifest link|アドオンのマニフェストのリンク|Link do manifesto do addon|Lien du manifeste de l’addon|Link del manifesto dell’addon|Manifest-Link des Add-ons
Tus addons|Your addons|あなたのアドオン|Seus addons|Vos addons|I tuoi addon|Deine Add-ons
Aún no has añadido ningún addon.|You haven't added any addons yet.|まだアドオンを追加していません。|Você ainda não adicionou nenhum addon.|Vous n’avez encore ajouté aucun addon.|Non hai ancora aggiunto nessun addon.|Du hast noch kein Add-on hinzugefügt.
Tu enlace suele incluir tu configuración (y tus cuentas de servicios). Se guarda solo en este dispositivo y solo se envía a ese addon.|Your link usually includes your settings (and your service accounts). It's stored only on this device and only sent to that addon.|リンクには通常あなたの設定（サービスのアカウントも）が含まれます。この端末だけに保存され、そのアドオンにだけ送られます。|Seu link costuma incluir sua configuração (e suas contas de serviços). Ele fica salvo só neste aparelho e só é enviado a esse addon.|Votre lien contient souvent vos réglages (et vos comptes de services). Il n’est enregistré que sur cet appareil et n’est envoyé qu’à cet addon.|Il tuo link di solito contiene la tua configurazione (e i tuoi account dei servizi). Resta salvato solo su questo dispositivo e viene inviato solo a quell’addon.|Dein Link enthält meist deine Einstellungen (und deine Dienstkonten). Er wird nur auf diesem Gerät gespeichert und nur an dieses Add-on gesendet.
Leyendo el addon…|Reading the addon…|アドオンを読み込み中…|Lendo o addon…|Lecture de l’addon…|Lettura dell’addon…|Add-on wird gelesen …
Addon añadido:|Addon added:|アドオンを追加しました：|Addon adicionado:|Addon ajouté :|Addon aggiunto:|Add-on hinzugefügt:
Qué enlaces funcionan|Which links work|使えるリンク|Quais links funcionam|Les liens qui fonctionnent|Quali link funzionano|Welche Links funktionieren
Qué enlaces no funcionan|Which links don't work|使えないリンク|Quais links não funcionam|Les liens qui ne fonctionnent pas|Quali link non funzionano|Welche Links nicht funktionieren
Cómo añadir una fuente|How to add a source|ソースの追加方法|Como adicionar uma fonte|Ajouter une source|Come aggiungere una fonte|So fügst du eine Quelle hinzu
Más fuentes|More sources|その他のソース|Mais fontes|Plus de sources|Altre fonti|Weitere Quellen
Vídeos verticales · desliza para ver más|Vertical videos · swipe for more|縦型動画・スワイプで次へ|Vídeos verticais · deslize para ver mais|Vidéos verticales · balayez pour en voir plus|Video verticali · scorri per vederne altri|Hochkant-Videos · wischen für mehr
Esta sección es solo para mayores de 18 años y está separada del resto de RE:OTAKU. Se bloquea de nuevo al cerrar la app.|This section is for adults 18+ only and is kept apart from the rest of RE:OTAKU. It locks again when you close the app.|このセクションは18歳以上専用で、RE:OTAKUの他の部分から分離されています。アプリを閉じると再びロックされます。|Esta seção é só para maiores de 18 anos e fica separada do resto do RE:OTAKU. Ela é bloqueada de novo ao fechar o app.|Cette section est réservée aux 18 ans et plus et reste séparée du reste de RE:OTAKU. Elle se verrouille à la fermeture de l’app.|Questa sezione è solo per maggiorenni ed è separata dal resto di RE:OTAKU. Si blocca di nuovo quando chiudi l’app.|Dieser Bereich ist nur für Erwachsene ab 18 und vom Rest von RE:OTAKU getrennt. Er sperrt sich beim Schließen der App wieder.
Mantén pulsado 5 segundos para confirmar que tienes 18 años o más|Hold for 5 seconds to confirm you are 18 or older|5秒間長押しして18歳以上であることを確認してください|Segure por 5 segundos para confirmar que tem 18 anos ou mais|Maintenez 5 secondes pour confirmer que vous avez 18 ans ou plus|Tieni premuto 5 secondi per confermare di avere almeno 18 anni|5 Sekunden gedrückt halten, um zu bestätigen, dass du mindestens 18 bist
Privado|Private|プライベート|Privado|Privé|Privato|Privat
Zona 18+|18+ Zone|18+ゾーン|Zona 18+|Zone 18+|Zona 18+|18+-Bereich
Salir y bloquear|Leave and lock|終了してロック|Sair e bloquear|Quitter et verrouiller|Esci e blocca|Verlassen und sperren
Pechos grandes|Busty|巨乳|Peitudas|Poitrine généreuse|Formose|Vollbusig
Top|Top|トップ|Top|Top|Top|Top
Reproducir shorts|Play shorts|ショートを再生|Assistir shorts|Lire les shorts|Riproduci short|Shorts abspielen
Episodios completos|Full episodes|フルエピソード|Episódios completos|Épisodes complets|Episodi completi|Ganze Folgen
Más hentai|More hentai|その他のヘンタイ|Mais hentai|Plus de hentai|Altri hentai|Mehr Hentai
Shorts nuevos|New shorts|新着ショート|Shorts novos|Nouveaux shorts|Nuovi short|Neue Shorts
Shorts|Shorts|ショート|Shorts|Shorts|Short|Shorts
Short|Short|ショート|Short|Short|Short|Short
Comentar|Comment|コメント|Comentar|Commenter|Commenta|Kommentieren
Activar sonido|Unmute|ミュート解除|Ativar som|Activer le son|Attiva audio|Ton an
Categorías|Categories|カテゴリー|Categorias|Catégories|Categorie|Kategorien
Toca el altavoz para activar el sonido|Tap the speaker to turn the sound on|スピーカーをタップして音声をオン|Toque no alto-falante para ativar o som|Touchez le haut-parleur pour activer le son|Tocca l’altoparlante per attivare l’audio|Tippe auf den Lautsprecher für Ton
No hay más episodios gratis|No more free episodes|無料のエピソードはこれ以上ありません|Não há mais episódios grátis|Plus d’épisodes gratuits|Non ci sono altri episodi gratuiti|Keine weiteren kostenlosen Folgen
Es el primer episodio|This is the first episode|最初のエピソードです|Este é o primeiro episódio|C’est le premier épisode|È il primo episodio|Das ist die erste Folge
No hay vídeos en esta categoría todavía.|No videos in this category yet.|このカテゴリーにはまだ動画がありません。|Ainda não há vídeos nesta categoria.|Pas encore de vidéos dans cette catégorie.|Ancora nessun video in questa categoria.|In dieser Kategorie gibt es noch keine Videos.
Los comentarios llegan pronto|Comments are coming soon|コメントは近日公開|Comentários em breve|Les commentaires arrivent bientôt|I commenti arriveranno presto|Kommentare kommen bald
Añade un comentario|Add a comment|コメントを追加|Adicione um comentário|Ajouter un commentaire|Aggiungi un commento|Kommentar hinzufügen
Sé el primero en comentar.|Be the first to comment.|最初のコメントを書こう。|Seja o primeiro a comentar.|Soyez le premier à commenter.|Commenta per primo.|Schreib den ersten Kommentar.
No se pudo enviar|Couldn’t send|送信できませんでした|Não foi possível enviar|Envoi impossible|Invio non riuscito|Senden fehlgeschlagen
Hay más episodios que no son gratuitos|More episodes exist that aren’t free|無料ではないエピソードが他にもあります|Há mais episódios que não são grátis|D’autres épisodes ne sont pas gratuits|Ci sono altri episodi non gratuiti|Weitere Folgen sind nicht kostenlos
Ya no me gusta|Unlike|いいねを取り消す|Descurtir|Je n’aime plus|Non mi piace più|Gefällt mir nicht mehr
Drama picante|Spicy drama|セクシードラマ|Drama picante|Drame épicé|Dramma piccante|Heißes Drama
Superhéroes|Superheroes|スーパーヒーロー|Super-heróis|Super-héros|Supereroi|Superhelden
Enviar|Send|送信|Enviar|Envoyer|Invia|Senden
Preguntando a tus addons…|Asking your addons…|アドオンに問い合わせ中…|Consultando seus addons…|Interrogation de vos addons…|Interrogo i tuoi addon…|Deine Add-ons werden gefragt …
Tus addons no tienen este episodio.|Your addons don't have this episode.|アドオンにこのエピソードはありません。|Seus addons não têm este episódio.|Vos addons n’ont pas cet épisode.|I tuoi addon non hanno questo episodio.|Deine Add-ons haben diese Folge nicht.
Torrent: no compatible|Torrent: not supported|トレント：非対応|Torrent: não compatível|Torrent : non pris en charge|Torrent: non supportato|Torrent: nicht unterstützt
No compatible|Not supported|非対応|Não compatível|Non pris en charge|Non supportato|Nicht unterstützt
No se pudo preguntar a tus addons.|Couldn't reach your addons.|アドオンに接続できませんでした。|Não foi possível consultar seus addons.|Impossible de joindre vos addons.|Impossibile raggiungere i tuoi addon.|Deine Add-ons waren nicht erreichbar.
Pega un enlace que empiece por https://.|Paste a link that starts with https://.|https:// で始まるリンクを貼ってください。|Cole um link que comece com https://.|Collez un lien qui commence par https://.|Incolla un link che inizi con https://.|Füge einen Link ein, der mit https:// beginnt.
Ese enlace no es una fuente: la respuesta es demasiado grande. Suele pasar al pegar una página web o una lista gigante en vez del archivo .json de la fuente.|That link isn't a source: the response is too large. This usually happens when you paste a web page or a huge list instead of the source's .json file.|そのリンクはソースではありません（応答が大きすぎます）。ソースの .json ではなく、ウェブページや巨大なリストを貼ったときによく起きます。|Esse link não é uma fonte: a resposta é grande demais. Costuma acontecer ao colar uma página web ou uma lista enorme em vez do arquivo .json da fonte.|Ce lien n’est pas une source : la réponse est trop volumineuse. Cela arrive souvent quand on colle une page web ou une liste énorme au lieu du fichier .json de la source.|Quel link non è una fonte: la risposta è troppo grande. Succede di solito incollando una pagina web o una lista enorme invece del file .json della fonte.|Dieser Link ist keine Quelle: Die Antwort ist zu groß. Das passiert meist, wenn man eine Webseite oder eine riesige Liste statt der .json-Datei der Quelle einfügt.
Ese enlace no devuelve un archivo .json. Si es de GitHub, usa el botón Raw y copia ese enlace.|That link doesn't return a .json file. If it's on GitHub, use the Raw button and copy that link.|そのリンクは .json ファイルを返しません。GitHub なら Raw ボタンを押してそのリンクをコピーしてください。|Esse link não retorna um arquivo .json. Se for do GitHub, use o botão Raw e copie esse link.|Ce lien ne renvoie pas de fichier .json. Sur GitHub, utilisez le bouton Raw et copiez ce lien.|Quel link non restituisce un file .json. Se è su GitHub, usa il pulsante Raw e copia quel link.|Dieser Link liefert keine .json-Datei. Bei GitHub tippe auf „Raw“ und kopiere diesen Link.
Es un repositorio de Mihon, Tachiyomi o Aniyomi. Esas fuentes son apps de Android (APK) y RE:OTAKU no puede ejecutarlas. Usa fuentes en formato Seanime.|It's a Mihon, Tachiyomi or Aniyomi repository. Those sources are Android apps (APK), and RE:OTAKU can't run them. Use Seanime-format sources.|Mihon・Tachiyomi・Aniyomi のリポジトリです。これらのソースは Android アプリ (APK) なので RE:OTAKU では動きません。Seanime 形式のソースを使ってください。|É um repositório do Mihon, Tachiyomi ou Aniyomi. Essas fontes são apps Android (APK) e o RE:OTAKU não consegue executá-las. Use fontes no formato Seanime.|C’est un dépôt Mihon, Tachiyomi ou Aniyomi. Ces sources sont des apps Android (APK) que RE:OTAKU ne peut pas exécuter. Utilisez des sources au format Seanime.|È un repository di Mihon, Tachiyomi o Aniyomi. Quelle fonti sono app Android (APK) e RE:OTAKU non può eseguirle. Usa fonti in formato Seanime.|Das ist ein Mihon-, Tachiyomi- oder Aniyomi-Repository. Diese Quellen sind Android-Apps (APK), die RE:OTAKU nicht ausführen kann. Nutze Quellen im Seanime-Format.
Es un addon de RE:OTAKU Add-on. Añádelo en la pestaña Addons.|It's a RE:OTAKU Add-on addon. Add it in the Addons tab.|RE:OTAKU Add-on のアドオンです。「アドオン」タブで追加してください。|É um addon do RE:OTAKU Add-on. Adicione na aba Addons.|C’est un addon RE:OTAKU Add-on. Ajoutez-le dans l’onglet Addons.|È un addon di RE:OTAKU Add-on. Aggiungilo nella scheda Addon.|Das ist ein RE:OTAKU Add-on-Add-on. Füge es im Tab „Add-ons“ hinzu.
La lista no tiene fuentes que podamos leer.|The list has no sources we can read.|このリストには読み込めるソースがありません。|A lista não tem fontes que possamos ler.|La liste ne contient aucune source lisible.|La lista non contiene fonti leggibili.|Die Liste enthält keine lesbaren Quellen.
Esta fuente está escrita en un lenguaje que la app no ejecuta (solo JavaScript y TypeScript).|This source is written in a language the app can't run (only JavaScript and TypeScript).|このソースはアプリで実行できない言語で書かれています（JavaScript と TypeScript のみ対応）。|Esta fonte foi escrita numa linguagem que o app não executa (só JavaScript e TypeScript).|Cette source est écrite dans un langage que l’app n’exécute pas (seulement JavaScript et TypeScript).|Questa fonte è scritta in un linguaggio che l’app non esegue (solo JavaScript e TypeScript).|Diese Quelle ist in einer Sprache geschrieben, die die App nicht ausführt (nur JavaScript und TypeScript).
La fuente no tiene un número de versión válido.|The source doesn't have a valid version number.|ソースのバージョン番号が正しくありません。|A fonte não tem um número de versão válido.|La source n’a pas de numéro de version valide.|La fonte non ha un numero di versione valido.|Die Quelle hat keine gültige Versionsnummer.
La fuente no indica dónde está su código (payloadURI).|The source doesn't say where its code is (payloadURI).|ソースがコードの場所 (payloadURI) を示していません。|A fonte não indica onde está o código (payloadURI).|La source n’indique pas où se trouve son code (payloadURI).|La fonte non indica dove si trova il codice (payloadURI).|Die Quelle gibt nicht an, wo ihr Code liegt (payloadURI).
No se pudo descargar el código de la fuente.|Couldn't download the source's code.|ソースのコードをダウンロードできませんでした。|Não foi possível baixar o código da fonte.|Impossible de télécharger le code de la source.|Impossibile scaricare il codice della fonte.|Der Code der Quelle konnte nicht geladen werden.
El código de la fuente es demasiado grande.|The source's code is too large.|ソースのコードが大きすぎます。|O código da fonte é grande demais.|Le code de la source est trop volumineux.|Il codice della fonte è troppo grande.|Der Code der Quelle ist zu groß.
El código no tiene la clase Provider que necesita una fuente.|The code doesn't have the Provider class a source needs.|コードにソースに必要な Provider クラスがありません。|O código não tem a classe Provider de que uma fonte precisa.|Le code n’a pas la classe Provider dont une source a besoin.|Il codice non ha la classe Provider che serve a una fonte.|Dem Code fehlt die Provider-Klasse, die eine Quelle braucht.
No se pudo preparar el código TypeScript de la fuente.|Couldn't prepare the source's TypeScript code.|ソースの TypeScript コードを準備できませんでした。|Não foi possível preparar o código TypeScript da fonte.|Impossible de préparer le code TypeScript de la source.|Impossibile preparare il codice TypeScript della fonte.|Der TypeScript-Code der Quelle konnte nicht vorbereitet werden.
La fuente no dice a qué webs se conecta y su código tampoco lo muestra.|The source doesn't say which websites it connects to, and its code doesn't show any either.|ソースは接続先のサイトを示しておらず、コードにも見当たりません。|A fonte não diz a quais sites se conecta e o código também não mostra.|La source n’indique pas à quels sites elle se connecte, et son code non plus.|La fonte non dice a quali siti si collega e nemmeno il suo codice lo mostra.|Die Quelle gibt nicht an, mit welchen Websites sie sich verbindet, und ihr Code zeigt es auch nicht.
La fuente quiere conectarse a demasiadas webs.|The source wants to connect to too many websites.|ソースの接続先サイトが多すぎます。|A fonte quer se conectar a sites demais.|La source veut se connecter à trop de sites.|La fonte vuole collegarsi a troppi siti.|Die Quelle will sich mit zu vielen Websites verbinden.
La fuente declara una web no válida.|The source lists an invalid website.|ソースが無効なサイトを指定しています。|A fonte declara um site inválido.|La source déclare un site invalide.|La fonte dichiara un sito non valido.|Die Quelle gibt eine ungültige Website an.
La web respondió con un error|The website answered with an error|サイトがエラーを返しました|O site respondeu com um erro|Le site a répondu par une erreur|Il sito ha risposto con un errore|Die Website hat mit einem Fehler geantwortet
No se pudo conectar. Comprueba el enlace y tu conexión.|Couldn't connect. Check the link and your connection.|接続できませんでした。リンクと接続を確認してください。|Não foi possível conectar. Verifique o link e sua conexão.|Connexion impossible. Vérifiez le lien et votre connexion.|Impossibile connettersi. Controlla il link e la connessione.|Keine Verbindung möglich. Prüfe den Link und deine Verbindung.
Pega el enlace del manifiesto del addon. Termina en /manifest.json.|Paste the addon's manifest link. It ends in /manifest.json.|アドオンのマニフェストのリンクを貼ってください。/manifest.json で終わります。|Cole o link do manifesto do addon. Ele termina em /manifest.json.|Collez le lien du manifeste de l’addon. Il se termine par /manifest.json.|Incolla il link del manifesto dell’addon. Finisce con /manifest.json.|Füge den Manifest-Link des Add-ons ein. Er endet auf /manifest.json.
Ese enlace no es el manifiesto de un addon.|That link isn't an addon manifest.|そのリンクはアドオンのマニフェストではありません。|Esse link não é o manifesto de um addon.|Ce lien n’est pas le manifeste d’un addon.|Quel link non è il manifesto di un addon.|Dieser Link ist kein Add-on-Manifest.
Ese addon no ofrece vídeos (solo catálogos o subtítulos).|That addon doesn't offer videos (only catalogs or subtitles).|そのアドオンは動画を提供していません（カタログや字幕のみ）。|Esse addon não oferece vídeos (só catálogos ou legendas).|Cet addon ne propose pas de vidéos (seulement des catalogues ou des sous-titres).|Quell’addon non offre video (solo cataloghi o sottotitoli).|Dieses Add-on bietet keine Videos (nur Kataloge oder Untertitel).
Ese addon necesita configurarse primero. Abre su página de configuración, guarda y copia el enlace que te da.|That addon needs to be set up first. Open its settings page, save, and copy the link it gives you.|そのアドオンは先に設定が必要です。設定ページを開いて保存し、表示されたリンクをコピーしてください。|Esse addon precisa ser configurado primeiro. Abra a página de configuração, salve e copie o link que ela der.|Cet addon doit d’abord être configuré. Ouvrez sa page de configuration, enregistrez et copiez le lien obtenu.|Quell’addon va prima configurato. Apri la sua pagina di configurazione, salva e copia il link che ti dà.|Dieses Add-on muss zuerst eingerichtet werden. Öffne seine Einstellungsseite, speichere und kopiere den Link, den du bekommst.
Fuentes de manga y de anime en formato Seanime: un archivo .json (el manifiesto) que apunta a su código en JavaScript o TypeScript.|Manga and anime sources in Seanime format: a .json file (the manifest) that points to its JavaScript or TypeScript code.|Seanime 形式のマンガ・アニメソース：JavaScript か TypeScript のコードを指す .json ファイル（マニフェスト）。|Fontes de mangá e anime no formato Seanime: um arquivo .json (o manifesto) que aponta para o código em JavaScript ou TypeScript.|Les sources de manga et d’anime au format Seanime : un fichier .json (le manifeste) qui pointe vers son code JavaScript ou TypeScript.|Fonti di manga e anime in formato Seanime: un file .json (il manifesto) che punta al codice JavaScript o TypeScript.|Manga- und Anime-Quellen im Seanime-Format: eine .json-Datei (das Manifest), die auf ihren JavaScript- oder TypeScript-Code zeigt.
Listas de fuentes: un .json con varias fuentes dentro. Se guardan en Explorar listas para buscar en ellas.|Source lists: a .json with several sources inside. They're saved under Browse lists so you can search them.|ソースのリスト：複数のソースが入った .json。「リストを見る」に保存され、検索できます。|Listas de fontes: um .json com várias fontes. Ficam salvas em Explorar listas para você buscar nelas.|Les listes de sources : un .json qui en contient plusieurs. Elles sont enregistrées dans Parcourir les listes pour y chercher.|Liste di fonti: un .json con più fonti. Vengono salvate in Esplora le liste per cercarci dentro.|Quellenlisten: eine .json mit mehreren Quellen. Sie werden unter „Listen durchsuchen“ gespeichert, damit du darin suchen kannst.
Addons de vídeo compatibles con RE:OTAKU Add-on, como AIOStreams: su enlace termina en /manifest.json. Van en la pestaña Addons.|RE:OTAKU Add-on-compatible video addons, like AIOStreams: their link ends in /manifest.json. They go in the Addons tab.|AIOStreams など RE:OTAKU Add-on 互換の動画アドオン：リンクは /manifest.json で終わります。「アドオン」タブで追加します。|Addons de vídeo compatíveis com o RE:OTAKU Add-on, como o AIOStreams: o link termina em /manifest.json. Vão na aba Addons.|Les addons vidéo compatibles RE:OTAKU Add-on, comme AIOStreams : leur lien se termine par /manifest.json. Ils vont dans l’onglet Addons.|Addon video compatibili con RE:OTAKU Add-on, come AIOStreams: il link finisce con /manifest.json. Vanno nella scheda Addon.|RE:OTAKU Add-on-kompatible Video-Add-ons wie AIOStreams: Ihr Link endet auf /manifest.json. Sie gehören in den Tab „Add-ons“.
Repositorios de Mihon, Tachiyomi, Aniyomi o Cloudstream: sus fuentes son apps de Android y no se pueden ejecutar aquí.|Mihon, Tachiyomi, Aniyomi or Cloudstream repositories: their sources are Android apps and can't run here.|Mihon・Tachiyomi・Aniyomi・Cloudstream のリポジトリ：ソースが Android アプリなので、ここでは動きません。|Repositórios do Mihon, Tachiyomi, Aniyomi ou Cloudstream: as fontes são apps Android e não rodam aqui.|Les dépôts Mihon, Tachiyomi, Aniyomi ou Cloudstream : leurs sources sont des apps Android et ne peuvent pas tourner ici.|Repository di Mihon, Tachiyomi, Aniyomi o Cloudstream: le loro fonti sono app Android e qui non funzionano.|Mihon-, Tachiyomi-, Aniyomi- oder Cloudstream-Repositorys: Ihre Quellen sind Android-Apps und laufen hier nicht.
Plugins y fuentes de catálogo de Seanime: cambian la app de Seanime, no traen capítulos ni episodios.|Seanime plugins and catalog sources: they change the Seanime app and don't bring chapters or episodes.|Seanime のプラグインとカタログソース：Seanime アプリを変えるもので、チャプターやエピソードは含みません。|Plugins e fontes de catálogo do Seanime: mudam o app Seanime e não trazem capítulos nem episódios.|Les plugins et sources de catalogue Seanime : ils modifient l’app Seanime et n’apportent ni chapitres ni épisodes.|Plugin e fonti di catalogo di Seanime: modificano l’app Seanime e non portano capitoli né episodi.|Seanime-Plugins und Katalogquellen: Sie verändern die Seanime-App und liefern keine Kapitel oder Folgen.
La página web de GitHub de una fuente. La app ya convierte esos enlaces, pero lo más seguro es abrir el archivo, pulsar Raw y copiar ese enlace.|A source's GitHub web page. The app converts those links now, but the safest way is to open the file, tap Raw and copy that link.|ソースの GitHub ウェブページ。アプリが自動で変換しますが、ファイルを開いて Raw を押し、そのリンクをコピーするのが確実です。|A página web do GitHub de uma fonte. O app já converte esses links, mas o mais seguro é abrir o arquivo, tocar em Raw e copiar esse link.|La page web GitHub d’une source. L’app convertit déjà ces liens, mais le plus sûr est d’ouvrir le fichier, d’appuyer sur Raw et de copier ce lien.|La pagina web GitHub di una fonte. L’app ora converte questi link, ma la cosa più sicura è aprire il file, toccare Raw e copiare quel link.|Die GitHub-Webseite einer Quelle. Die App wandelt solche Links um, am sichersten ist es aber, die Datei zu öffnen, auf „Raw“ zu tippen und diesen Link zu kopieren.
Copia el enlace del archivo .json de la fuente (o de una lista).|Copy the link to the source's .json file (or a list's).|ソース（またはリスト）の .json ファイルのリンクをコピーします。|Copie o link do arquivo .json da fonte (ou de uma lista).|Copiez le lien du fichier .json de la source (ou d’une liste).|Copia il link del file .json della fonte (o di una lista).|Kopiere den Link zur .json-Datei der Quelle (oder einer Liste).
Pégalo en Fuentes y pulsa Revisar.|Paste it in Sources and tap Review.|「ソース」に貼って「確認」を押します。|Cole em Fontes e toque em Revisar.|Collez-le dans Sources et appuyez sur Vérifier.|Incollalo in Fonti e tocca Controlla.|Füge ihn unter „Quellen“ ein und tippe auf „Prüfen“.
Mira su nombre, su autor y las webs a las que se conectará, y pulsa Añadir.|Check its name, author and the websites it will connect to, then tap Add.|名前・作者・接続先のサイトを確認して「追加」を押します。|Veja o nome, o autor e os sites a que ela vai se conectar, e toque em Adicionar.|Vérifiez son nom, son auteur et les sites auxquels elle se connectera, puis appuyez sur Ajouter.|Controlla nome, autore e siti a cui si collegherà, poi tocca Aggiungi.|Prüfe Name, Autor und die Websites, mit denen sie sich verbindet, und tippe dann auf „Hinzufügen“.
Las fuentes de manga aparecen en cada manga, en Capítulos. Las de vídeo, en Más fuentes de cada episodio.|Manga sources show up on each manga, under Chapters. Video ones show up under More sources on each episode.|マンガのソースは各作品の「チャプター」に、動画のソースは各エピソードの「その他のソース」に表示されます。|As fontes de mangá aparecem em cada mangá, em Capítulos. As de vídeo, em Mais fontes de cada episódio.|Les sources de manga apparaissent sur chaque manga, dans Chapitres. Les sources vidéo, dans Plus de sources sur chaque épisode.|Le fonti di manga compaiono in ogni manga, in Capitoli. Quelle video, in Altre fonti di ogni episodio.|Manga-Quellen erscheinen bei jedem Manga unter „Kapitel“, Video-Quellen bei jeder Folge unter „Weitere Quellen“.
Cada fuente funciona en una página aislada, sin acceso a tu cuenta, tu biblioteca ni tus cookies.|Each source runs in an isolated page, with no access to your account, your library or your cookies.|各ソースは隔離されたページで動き、アカウント・ライブラリ・Cookie にはアクセスできません。|Cada fonte roda numa página isolada, sem acesso à sua conta, biblioteca ou cookies.|Chaque source tourne dans une page isolée, sans accès à votre compte, votre bibliothèque ni vos cookies.|Ogni fonte gira in una pagina isolata, senza accesso al tuo account, alla tua libreria o ai tuoi cookie.|Jede Quelle läuft auf einer isolierten Seite, ohne Zugriff auf dein Konto, deine Bibliothek oder deine Cookies.
Solo puede conectarse a las webs que declara o que aparecen en su código, y lo ves antes de añadirla.|It can only connect to the websites it declares or that appear in its code, and you see them before adding it.|接続できるのは宣言されたサイトかコードに書かれたサイトだけで、追加する前に確認できます。|Ela só pode se conectar aos sites que declara ou que aparecem no código, e você vê isso antes de adicionar.|Elle ne peut se connecter qu’aux sites qu’elle déclare ou qui figurent dans son code, et vous les voyez avant de l’ajouter.|Può collegarsi solo ai siti che dichiara o che compaiono nel suo codice, e li vedi prima di aggiungerla.|Sie kann sich nur mit den Websites verbinden, die sie angibt oder die in ihrem Code stehen, und du siehst sie vor dem Hinzufügen.
WeebCentral viene incluido para leer manga; el resto de fuentes las eliges tú.|WeebCentral comes built in for reading manga; any other source is your choice.|漫画を読むためのWeebCentralを内蔵。他のソースはお好みで。|O WeebCentral vem incluído para ler mangá; as outras fontes você escolhe.|WeebCentral est inclus pour lire des mangas ; les autres sources, c’est toi qui choisis.|WeebCentral è incluso per leggere manga; le altre fonti le scegli tu.|WeebCentral ist zum Manga-Lesen dabei; weitere Quellen wählst du selbst.
Se conectará a estas webs (encontradas en su código):|It will connect to these websites (found in its code):|次のサイトに接続します（コード内で検出）：|Ela vai se conectar a estes sites (encontrados no código):|Elle se connectera à ces sites (trouvés dans son code) :|Si collegherà a questi siti (trovati nel suo codice):|Sie verbindet sich mit diesen Websites (in ihrem Code gefunden):
Catálogo|Catalog|カタログ|Catálogo|Catalogue|Catalogo|Katalog
Plugin|Plugin|プラグイン|Plugin|Plugin|Plugin|Plugin
Torrents|Torrents|トレント|Torrents|Torrents|Torrent|Torrents
Anime|Anime|アニメ|Anime|Anime|Anime|Anime
No se pudo cargar. Comprueba tu conexión.|Couldn’t load. Check your connection.|読み込めませんでした。接続を確認してください。|Não foi possível carregar. Verifique sua conexão.|Chargement impossible. Vérifiez votre connexion.|Impossibile caricare. Controlla la connessione.|Laden fehlgeschlagen. Prüfe deine Verbindung.
Te puede gustar|You might like|おすすめ|Você pode gostar|Vous aimerez peut-être|Potrebbe piacerti|Das könnte dir gefallen
Mahō shōjo|Magical girl|魔法少女|Garota mágica|Magical girl|Maghette|Magical Girl
Buscando algo bueno…|Finding something good…|おすすめを探しています…|Procurando algo bom…|On cherche quelque chose de bien…|Cerco qualcosa di bello…|Suche etwas Gutes…
No se pudo elegir. Prueba otra vez.|Couldn’t pick one. Try again.|選べませんでした。もう一度お試しください。|Não deu para escolher. Tente de novo.|Impossible de choisir. Réessayez.|Non è stato possibile scegliere. Riprova.|Auswahl fehlgeschlagen. Versuch es noch einmal.
Luminosidad|Brightness|明るさ|Brilho da tela|Luminosité|Luminosità|Helligkeit
Cómo funciona|How it works|使い方|Como funciona|Comment ça marche|Come funziona|So funktioniert's
Pega el enlace del manifiesto de una fuente y pulsa Revisar. Verás su nombre, su autor y cada web a la que se conectará antes de añadirla. Puedes quitarla cuando quieras.|Paste a source's manifest link and press Review. You'll see its name, author and every website it connects to before adding it. You can remove it any time.|ソースのマニフェストのリンクを貼り付けて「確認」を押してください。追加する前に名前、作者、接続先のサイトがすべて表示されます。いつでも削除できます。|Cole o link do manifesto de uma fonte e toque em Revisar. Você verá o nome, o autor e cada site ao qual ela se conecta antes de adicioná-la. Pode removê-la quando quiser.|Collez le lien du manifeste d’une source et appuyez sur Vérifier. Vous verrez son nom, son auteur et chaque site contacté avant de l’ajouter. Vous pouvez la retirer à tout moment.|Incolla il link del manifest di una fonte e premi Controlla. Vedrai nome, autore e ogni sito a cui si collega prima di aggiungerla. Puoi rimuoverla quando vuoi.|Füge den Manifest-Link einer Quelle ein und tippe auf Prüfen. Vor dem Hinzufügen siehst du Name, Autor und jede Website, mit der sie sich verbindet. Du kannst sie jederzeit entfernen.
esta semana|this week|今週|esta semana|cette semaine|questa settimana|diese Woche
Lo más leído esta semana|Most read this week|今週もっとも読まれた作品|Os mais lidos da semana|Les plus lus cette semaine|I più letti della settimana|Diese Woche am meisten gelesen
Webtoons a todo color|Webtoons in full colour|フルカラーのウェブトゥーン|Webtoons coloridos|Des webtoons tout en couleur|Webtoon a colori|Webtoons in Farbe
Capítulos nuevos cada semana|New chapters every week|毎週新しいチャプター|Capítulos novos toda semana|Nouveaux chapitres chaque semaine|Nuovi capitoli ogni settimana|Jede Woche neue Kapitel
Clásicos que no fallan|Classics that never miss|外さない名作|Clássicos que não falham|Des classiques infaillibles|Classici che non deludono|Klassiker, die immer gehen
Las historias detrás del anime|The stories behind the anime|アニメの原作|As histórias por trás do anime|Les histoires derrière l’anime|Le storie dietro l’anime|Die Geschichten hinter dem Anime
Mostrar más|Show more|もっと見る|Mostrar mais|Afficher plus|Mostra di più|Mehr anzeigen
Mostrar menos|Show less|閉じる|Mostrar menos|Afficher moins|Mostra meno|Weniger anzeigen
Lectura muy pronto|Reading coming soon|読書機能は近日公開|Leitura em breve|Lecture bientôt disponible|Lettura in arrivo|Lesen kommt bald
Cuando añadas una fuente, aquí verás cada capítulo con su portada y tu progreso se guardará en AniList.|Once you add a source, every chapter shows up here with its cover, and your progress is saved to AniList.|ソースを追加すると、各チャプターが表紙付きでここに表示され、進捗はAniListに保存されます。|Quando você adicionar uma fonte, cada capítulo aparecerá aqui com a capa, e seu progresso será salvo no AniList.|Une fois une source ajoutée, chaque chapitre apparaît ici avec sa couverture et votre progression est enregistrée sur AniList.|Quando aggiungi una fonte, ogni capitolo appare qui con la copertina e i progressi vengono salvati su AniList.|Sobald du eine Quelle hinzufügst, erscheint hier jedes Kapitel mit Cover, und dein Fortschritt wird auf AniList gespeichert.
Ajustes de lectura|Reading settings|読書設定|Ajustes de leitura|Réglages de lecture|Impostazioni di lettura|Leseeinstellungen
Modo|Mode|モード|Modo|Mode|Modalità|Modus
Ancho de página|Page width|ページ幅|Largura da página|Largeur de page|Larghezza pagina|Seitenbreite
Completo|Full|フル|Completa|Pleine|Piena|Voll
Estrecho|Narrow|狭い|Estreita|Étroite|Stretta|Schmal
Espacio entre páginas|Space between pages|ページ間の余白|Espaço entre páginas|Espace entre les pages|Spazio tra le pagine|Abstand zwischen Seiten
Sin espacio|None|なし|Sem espaço|Aucun|Nessuno|Keiner
Ajuste|Fit|表示サイズ|Ajuste|Ajustement|Adattamento|Anpassung
Ancho|Width|幅|Largura|Largeur|Larghezza|Breite
Alto|Height|高さ|Altura|Hauteur|Altezza|Höhe
Original|Original|原寸|Original|Original|Originale|Original
Gris|Grey|グレー|Cinza|Gris|Grigio|Grau
Manga y manhwa, muy pronto|Manga and manhwa, coming soon|マンガとマンファ、近日登場|Mangá e manhwa, em breve|Manga et manhwa, bientôt|Manga e manhwa, in arrivo|Manga und Manhwa, bald
Ya puedes explorar el catálogo de manga, manhwa y novelas ligeras. La lectura llegará en una próxima versión.|You can already explore the manga, manhwa and light novel catalogue. Reading arrives in an upcoming version.|マンガ、マンファ、ライトノベルのカタログをすでに閲覧できます。読書機能は今後のバージョンで追加されます。|Você já pode explorar o catálogo de mangá, manhwa e light novels. A leitura chega em uma próxima versão.|Vous pouvez déjà explorer le catalogue de manga, manhwa et light novels. La lecture arrive dans une prochaine version.|Puoi già esplorare il catalogo di manga, manhwa e light novel. La lettura arriverà in una prossima versione.|Du kannst den Katalog mit Manga, Manhwa und Light Novels schon erkunden. Lesen kommt in einer der nächsten Versionen.
Ver manga|See manga|マンガを見る|Ver mangá|Voir les manga|Vedi manga|Manga ansehen
Continuar capítulo|Continue chapter|続きを読む：第|Continuar capítulo|Reprendre le chapitre|Continua capitolo|Weiter mit Kapitel
Capítulo anterior|Previous chapter|前のチャプター|Capítulo anterior|Chapitre précédent|Capitolo precedente|Vorheriges Kapitel
Manga ←|Manga ←|マンガ ←|Mangá ←|Manga ←|Manga ←|Manga ←
Páginas →|Pages →|ページ →|Páginas →|Pages →|Pagine →|Seiten →
Vertical|Vertical|縦スクロール|Vertical|Vertical|Verticale|Vertikal
Fin|End|終わり|Fim|Fin|Fine|Ende
terminado|finished|読了|concluído|terminé|finito|beendet
Volver a la serie|Back to the series|作品に戻る|Voltar à série|Retour à la série|Torna alla serie|Zurück zur Serie
Este capítulo no tiene páginas en esta fuente.|This chapter has no pages on this source.|このソースにはこのチャプターのページがありません。|Este capítulo não tem páginas nesta fonte.|Ce chapitre n’a pas de pages sur cette source.|Questo capitolo non ha pagine in questa fonte.|Dieses Kapitel hat in dieser Quelle keine Seiten.
Fuente|Source|ソース|Fonte|Source|Fonte|Quelle
Añade fuentes de anime y manga por enlace. Cada fuente funciona aislada: solo puede conectarse a las webs que declara y nunca ve tu cuenta.|Add anime and manga sources by link. Each source runs isolated: it can only reach the websites it declares and never sees your account.|リンクからアニメとマンガのソースを追加できます。各ソースは隔離されて動作し、宣言したサイトにしか接続できず、アカウントにも触れません。|Adicione fontes de anime e mangá por link. Cada fonte roda isolada: só acessa os sites que declara e nunca vê sua conta.|Ajoutez des sources d’anime et de manga par lien. Chaque source est isolée : elle ne contacte que les sites qu’elle déclare et ne voit jamais votre compte.|Aggiungi fonti di anime e manga tramite link. Ogni fonte è isolata: raggiunge solo i siti che dichiara e non vede mai il tuo account.|Füge Anime- und Manga-Quellen per Link hinzu. Jede Quelle läuft isoliert: Sie erreicht nur die angegebenen Websites und sieht nie dein Konto.
Enlace del manifiesto|Manifest link|マニフェストのリンク|Link do manifesto|Lien du manifeste|Link del manifest|Manifest-Link
Revisar|Review|確認|Revisar|Vérifier|Controlla|Prüfen
Instaladas|Installed|インストール済み|Instaladas|Installées|Installate|Installiert
Quitar|Remove|削除|Remover|Retirer|Rimuovi|Entfernen
Aún no has añadido ninguna fuente.|You haven’t added any sources yet.|まだソースを追加していません。|Você ainda não adicionou fontes.|Vous n’avez encore ajouté aucune source.|Non hai ancora aggiunto fonti.|Du hast noch keine Quellen hinzugefügt.
Pega el enlace del manifiesto (empieza por https://).|Paste the manifest link (it starts with https://).|マニフェストのリンクを貼り付けてください（https://で始まります）。|Cole o link do manifesto (começa com https://).|Collez le lien du manifeste (commence par https://).|Incolla il link del manifest (inizia con https://).|Füge den Manifest-Link ein (beginnt mit https://).
Leyendo la fuente…|Reading the source…|ソースを読み込み中…|Lendo a fonte…|Lecture de la source…|Lettura della fonte…|Quelle wird gelesen…
por|by|作成：|por|par|di|von
instalada|installed|インストール済み|instalada|installée|installata|installiert
Se conectará a:|It will connect to:|接続先：|Vai se conectar a:|Elle se connectera à :|Si collegherà a:|Verbindet sich mit:
Las fuentes son de terceros. RE:OTAKU no controla su contenido.|Sources are made by third parties. RE:OTAKU doesn’t control their content.|ソースは第三者が作成したものです。RE:OTAKUはその内容を管理していません。|As fontes são de terceiros. O RE:OTAKU não controla o conteúdo delas.|Les sources sont faites par des tiers. RE:OTAKU ne contrôle pas leur contenu.|Le fonti sono di terze parti. RE:OTAKU non ne controlla il contenuto.|Quellen stammen von Dritten. RE:OTAKU kontrolliert ihre Inhalte nicht.
Actualizar|Update|更新|Atualizar|Mettre à jour|Aggiorna|Aktualisieren
Añadir|Add|追加|Adicionar|Ajouter|Aggiungi|Hinzufügen
Fuente añadida.|Source added.|ソースを追加しました。|Fonte adicionada.|Source ajoutée.|Fonte aggiunta.|Quelle hinzugefügt.
No se pudo añadir:|Couldn’t add it:|追加できませんでした：|Não foi possível adicionar:|Impossible de l’ajouter :|Impossibile aggiungerla:|Konnte nicht hinzugefügt werden:
Las fuentes solo funcionan en la app.|Sources only work in the app.|ソースはアプリ内でのみ動作します。|As fontes só funcionam no app.|Les sources ne fonctionnent que dans l’app.|Le fonti funzionano solo nell’app.|Quellen funktionieren nur in der App.
La fuente tardó demasiado.|The source took too long.|ソースの応答が遅すぎました。|A fonte demorou demais.|La source a mis trop de temps.|La fonte ci ha messo troppo.|Die Quelle hat zu lange gebraucht.
Buscando capítulos…|Looking for chapters…|チャプターを検索中…|Procurando capítulos…|Recherche des chapitres…|Ricerca dei capitoli…|Kapitel werden gesucht…
Los capítulos de manga y manhwa todavía están en desarrollo.|Manga and manhwa chapter coverage is still a work in progress.|マンガとマンファの話数の拡充は進行中です。|A cobertura de capítulos de mangás e manhwas ainda está em desenvolvimento.|Le catalogue des chapitres de mangas et de manhwas est encore en cours de développement.|Il catalogo dei capitoli di manga e manhwa è ancora in fase di sviluppo.|Das Kapitelangebot für Manga und Manhwa wird noch ausgebaut.
Capítulo|Chapter|第|Capítulo|Chapitre|Capitolo|Kapitel
Leído|Read|既読|Lido|Lu|Letto|Gelesen
Ninguna fuente tiene este título|No source has this title|この作品を扱うソースはありません|Nenhuma fonte tem este título|Aucune source n’a ce titre|Nessuna fonte ha questo titolo|Keine Quelle hat diesen Titel
Prueba a añadir otra fuente en Fuentes.|Try adding another source in Sources.|「ソース」で別のソースを追加してみてください。|Tente adicionar outra fonte em Fontes.|Essayez d’ajouter une autre source dans Sources.|Prova ad aggiungere un’altra fonte in Fonti.|Füge unter Quellen eine weitere Quelle hinzu.
Cargando páginas…|Loading pages…|ページを読み込み中…|Carregando páginas…|Chargement des pages…|Caricamento pagine…|Seiten werden geladen…
No se pudieron cargar las páginas.|Couldn’t load the pages.|ページを読み込めませんでした。|Não foi possível carregar as páginas.|Impossible de charger les pages.|Impossibile caricare le pagine.|Seiten konnten nicht geladen werden.
Siguiente capítulo|Next chapter|次のチャプター|Próximo capítulo|Chapitre suivant|Capitolo successivo|Nächstes Kapitel
Has llegado al último capítulo.|You’ve reached the latest chapter.|最新のチャプターです。|Você chegou ao último capítulo.|Vous êtes au dernier chapitre.|Sei all’ultimo capitolo.|Du bist beim neuesten Kapitel.
Recuentos de la vida|Slice of life|日常|Cotidiano|Tranche de vie|Slice of life|Alltag
Manga|Manga|マンガ|Mangá|Manga|Manga|Manga
Manga y manhwa|Manga and manhwa|マンガとマンファ|Mangá e manhwa|Manga et manhwa|Manga e manhwa|Manga und Manhwa
Novela ligera|Light novel|ライトノベル|Light novel|Light novel|Light novel|Light Novel
Ver detalles|View details|詳細を見る|Ver detalhes|Voir les détails|Vedi dettagli|Details ansehen
La lectura llegará con las fuentes. Ya puedes explorar el catálogo.|Reading arrives with sources. You can already explore the catalogue.|読書機能はソース追加後に利用できます。カタログはすでに見られます。|A leitura chega com as fontes. Você já pode explorar o catálogo.|La lecture arrive avec les sources. Vous pouvez déjà explorer le catalogue.|La lettura arriverà con le fonti. Puoi già esplorare il catalogo.|Lesen kommt mit den Quellen. Den Katalog kannst du schon erkunden.
Manhwa populares|Popular manhwa|人気のマンファ|Manhwas populares|Manhwas populaires|Manhwa popolari|Beliebte Manhwa
En publicación|Publishing|連載中|Em publicação|En cours|In corso|Laufend
Novelas ligeras|Light novels|ライトノベル|Light novels|Light novels|Light novel|Light Novels
Finalizado|Finished|完結|Finalizado|Terminé|Concluso|Abgeschlossen
Cancelado|Cancelled|打ち切り|Cancelado|Annulé|Cancellato|Abgebrochen
capítulos|chapters|話|capítulos|chapitres|capitoli|Kapitel
volúmenes|volumes|巻|volumes|volumes|volumi|Bände
Leer|Read|読む|Ler|Lire|Leggi|Lesen
Añade una fuente para leer|Add a source to read|読むにはソースを追加|Adicione uma fonte para ler|Ajoutez une source pour lire|Aggiungi una fonte per leggere|Füge eine Quelle zum Lesen hinzu
Las fuentes de manga llegarán pronto. Cuando haya una, los capítulos aparecerán aquí y tu progreso se guardará en AniList.|Manga sources are coming soon. Once one is added, chapters appear here and your progress is saved to AniList.|マンガのソースは近日追加予定です。追加されると、ここにチャプターが表示され、進捗はAniListに保存されます。|As fontes de mangá chegam em breve. Quando houver uma, os capítulos aparecem aqui e seu progresso é salvo no AniList.|Les sources de manga arrivent bientôt. Dès qu’il y en a une, les chapitres apparaissent ici et votre progression est enregistrée sur AniList.|Le fonti manga arrivano presto. Quando ce n’è una, i capitoli compaiono qui e i progressi vengono salvati su AniList.|Manga-Quellen kommen bald. Sobald eine da ist, erscheinen hier die Kapitel und dein Fortschritt wird auf AniList gespeichert.
RE:OTAKU es una app de anime rápida y ligera para móvil y Android TV.|RE:OTAKU is a fast, lightweight anime app for phones and Android TV.|RE:OTAKUはスマホとAndroid TV向けの高速で軽量なアニメアプリです。|RE:OTAKU é um app de anime rápido e leve para celular e Android TV.|RE:OTAKU est une app d’anime rapide et légère pour mobile et Android TV.|RE:OTAKU è un’app di anime veloce e leggera per telefono e Android TV.|RE:OTAKU ist eine schnelle, leichte Anime-App für Handy und Android TV.
Qué hace|What it does|できること|O que faz|Ce qu’elle fait|Cosa fa|Was sie kann
Reúne series, películas, estrenos, tu biblioteca y tu lista de AniList en un solo lugar.|It brings series, movies, new releases, your library and your AniList list together in one place.|シリーズ、映画、新作、ライブラリ、AniListのリストを一か所にまとめます。|Reúne séries, filmes, lançamentos, sua biblioteca e sua lista do AniList em um só lugar.|Elle réunit séries, films, nouveautés, votre bibliothèque et votre liste AniList au même endroit.|Riunisce serie, film, novità, la tua libreria e la tua lista AniList in un unico posto.|Serien, Filme, Neuerscheinungen, deine Bibliothek und deine AniList-Liste an einem Ort.
Busca los episodios en fuentes públicas en el momento y los reproduce con su propio reproductor, con subtítulos en tu idioma.|It finds episodes on public sources on the fly and plays them in its own player, with subtitles in your language.|公開ソースからその場でエピソードを探し、独自のプレーヤーであなたの言語の字幕付きで再生します。|Busca os episódios em fontes públicas na hora e os reproduz no próprio player, com legendas no seu idioma.|Elle trouve les épisodes sur des sources publiques à la volée et les lit dans son propre lecteur, avec des sous-titres dans votre langue.|Trova gli episodi su fonti pubbliche al momento e li riproduce nel proprio player, con i sottotitoli nella tua lingua.|Sie findet Folgen live in öffentlichen Quellen und spielt sie im eigenen Player mit Untertiteln in deiner Sprache ab.
Los datos de las fichas proceden de AniList y Kitsu; los fondos, logos y sinopsis traducidas, de TMDB cuando están disponibles.|Title details come from AniList and Kitsu; backgrounds, logos and translated summaries come from TMDB when available.|作品情報はAniListとKitsu、背景・ロゴ・翻訳あらすじはTMDBから取得します（利用可能な場合）。|Os dados vêm do AniList e do Kitsu; fundos, logos e sinopses traduzidas vêm do TMDB quando disponíveis.|Les fiches viennent d’AniList et Kitsu ; fonds, logos et résumés traduits viennent de TMDB lorsqu’ils sont disponibles.|Le schede provengono da AniList e Kitsu; sfondi, loghi e trame tradotte da TMDB quando disponibili.|Titeldaten stammen von AniList und Kitsu; Hintergründe, Logos und übersetzte Inhalte von TMDB, wenn verfügbar.
RE:OTAKU no aloja ningún vídeo. Usa la API de TMDB sin estar avalado ni certificado por TMDB.|RE:OTAKU doesn’t host any videos. It uses the TMDB API but is not endorsed or certified by TMDB.|RE:OTAKUは動画をホストしていません。TMDB APIを使用していますが、TMDBの承認・認定は受けていません。|O RE:OTAKU não hospeda vídeos. Usa a API do TMDB sem ser endossado ou certificado pelo TMDB.|RE:OTAKU n’héberge aucune vidéo. Elle utilise l’API TMDB sans être approuvée ni certifiée par TMDB.|RE:OTAKU non ospita alcun video. Usa l’API di TMDB senza essere approvata o certificata da TMDB.|RE:OTAKU hostet keine Videos. Es nutzt die TMDB-API, ist aber nicht von TMDB unterstützt oder zertifiziert.
RE:OTAKU no aloja vídeos: los episodios se reproducen desde fuentes externas de terceros. Las solicitudes sobre un vídeo deben dirigirse a quien lo aloja.|RE:OTAKU doesn’t host videos: episodes play from third-party external sources. Requests about a video should go to whoever hosts it.|RE:OTAKUは動画をホストしていません。エピソードは第三者の外部ソースから再生されます。動画に関するご依頼はホスト元へお願いします。|O RE:OTAKU não hospeda vídeos: os episódios vêm de fontes externas. Pedidos sobre um vídeo devem ir para quem o hospeda.|RE:OTAKU n’héberge pas de vidéos : les épisodes viennent de sources externes. Les demandes concernant une vidéo vont à son hébergeur.|RE:OTAKU non ospita video: gli episodi provengono da fonti esterne. Le richieste su un video vanno a chi lo ospita.|RE:OTAKU hostet keine Videos: Folgen kommen aus externen Quellen. Anfragen zu einem Video gehen an dessen Hoster.
Grosor|Thickness|太さ|Espessura|Épaisseur|Spessore|Stärke
Altura|Height|高さ|Altura|Hauteur|Altezza|Höhe
Negrita|Bold|太字|Negrito|Gras|Grassetto|Fett
Media|Middle|中|Média|Milieu|Media|Mitte
Alta|High|上|Alta|Haut|Alta|Oben
Series, ajustes, funciones…|Shows, settings, features…|作品・設定・機能…|Séries, ajustes, funções…|Séries, réglages, fonctions…|Serie, impostazioni, funzioni…|Serien, Einstellungen, Funktionen…
¿Qué veo?|What to watch?|何を見る？|O que ver?|Que regarder ?|Cosa guardo?|Was schauen?
Ver juntos|Watch together|一緒に見る|Ver juntos|Regarder ensemble|Guarda insieme|Zusammen schauen
Aleatorio|Random|ランダム|Aleatório|Au hasard|Casuale|Zufall
Estadísticas|Stats|統計|Estatísticas|Statistiques|Statistiche|Statistik
Idioma|Language|言語|Idioma|Langue|Lingua|Sprache
En la app|In the app|アプリ内|No app|Dans l’app|Nell’app|In der App
En tu biblioteca|In your library|ライブラリ内|Na sua biblioteca|Dans votre bibliothèque|Nella tua libreria|In deiner Mediathek
Ninguna serie con ese nombre.|No show with that name.|該当する作品がありません。|Nenhuma série com esse nome.|Aucune série à ce nom.|Nessuna serie con quel nome.|Keine Serie mit diesem Namen.
No se pudo buscar ahora.|Couldn’t search right now.|検索できませんでした。|Não foi possível buscar agora.|Recherche impossible.|Ricerca non riuscita.|Suche nicht möglich.
Debates|Debates|ディベート|Debates|Débats|Dibattiti|Diskussionen
Peticiones|Requests|リクエスト|Pedidos|Demandes|Richieste|Wünsche
Míos|Mine|自分|Meus|Les miens|Miei|Meine
Debate|Debate|ディベート|Debate|Débat|Dibattito|Diskussion
Petición|Request|リクエスト|Pedido|Demande|Richiesta|Wunsch
Responder|Reply|返信|Responder|Répondre|Rispondi|Antworten
Chat en vivo|Live chat|ライブチャット|Chat ao vivo|Chat en direct|Chat dal vivo|Live-Chat
Entra a la sala general|Join the main room|メインルームへ|Entre na sala geral|Rejoignez le salon|Entra nella stanza|Zum Hauptraum
Crea una sala|Create a room|ルームを作成|Crie uma sala|Créez un salon|Crea una stanza|Raum erstellen
Nueva publicación|New post|新規投稿|Nova publicação|Nouvelle publication|Nuovo post|Neuer Beitrag
Publicar|Post|投稿|Publicar|Publier|Pubblica|Posten
Publicado|Posted|投稿しました|Publicado|Publié|Pubblicato|Gepostet
Título|Title|タイトル|Título|Titre|Titolo|Titel
¿Qué quieres contar?|What’s on your mind?|何を話したい？|O que você quer contar?|De quoi parler ?|Cosa vuoi dire?|Worum geht’s?
¿Qué anime echas en falta?|Which anime is missing?|足りない作品は？|Qual anime falta?|Quel anime manque ?|Quale anime manca?|Welcher Anime fehlt?
Contiene spoilers|Contains spoilers|ネタバレあり|Contém spoilers|Contient des spoilers|Contiene spoiler|Enthält Spoiler
Contiene spoiler. Toca para verlo.|Contains a spoiler. Tap to view.|ネタバレを含みます。タップで表示。|Contém spoiler. Toque para ver.|Spoiler. Touchez pour voir.|Contiene spoiler. Tocca per vedere.|Spoiler. Tippen zum Anzeigen.
Únete a la conversación|Join the conversation|会話に参加|Participe da conversa|Rejoignez la conversation|Unisciti alla conversazione|Mach mit
Inicia sesión para comentar, abrir debates y dar me gusta.|Sign in to comment, start debates and like.|ログインしてコメント・投稿・いいね。|Entre para comentar, abrir debates e curtir.|Connectez-vous pour commenter et aimer.|Accedi per commentare e mettere mi piace.|Melde dich an, um mitzureden.
Aún no has publicado|You haven’t posted yet|まだ投稿がありません|Você ainda não publicou|Vous n’avez rien publié|Non hai ancora pubblicato|Noch nichts gepostet
Comenta un episodio o abre un debate.|Comment on an episode or start a debate.|コメントやディベートを始めよう。|Comente um episódio ou abra um debate.|Commentez ou ouvrez un débat.|Commenta o apri un dibattito.|Kommentiere oder starte eine Diskussion.
Inicia sesión|Sign in|ログイン|Entre|Connectez-vous|Accedi|Anmelden
Aquí verás tus comentarios y debates.|Your comments and debates appear here.|あなたの投稿がここに表示されます。|Seus comentários e debates aparecem aqui.|Vos publications apparaissent ici.|I tuoi post appaiono qui.|Deine Beiträge erscheinen hier.
Aún no hay debates|No debates yet|ディベートはまだありません|Ainda não há debates|Aucun débat|Ancora nessun dibattito|Noch keine Diskussionen
Abre el primero y la gente responderá.|Start the first one and people will reply.|最初の投稿をしてみよう。|Abra o primeiro e vão responder.|Ouvrez le premier.|Apri il primo.|Starte die erste.
Abrir un debate|Start a debate|ディベートを始める|Abrir debate|Ouvrir un débat|Apri un dibattito|Diskussion starten
Aún no hay peticiones|No requests yet|リクエストはまだありません|Ainda não há pedidos|Aucune demande|Nessuna richiesta|Noch keine Wünsche
Di qué anime echas en falta.|Say which anime is missing.|足りない作品を教えてください。|Diga qual anime falta.|Dites quel anime manque.|Di’ quale anime manca.|Sag, welcher Anime fehlt.
Aún no hay comentarios|No comments yet|コメントはまだありません|Ainda não há comentários|Aucun commentaire|Nessun commento|Noch keine Kommentare
Sé la primera persona en comentar un episodio.|Be the first to comment on an episode.|最初のコメントをしよう。|Seja a primeira pessoa a comentar.|Soyez le premier à commenter.|Commenta per primo.|Kommentiere als Erstes.
Ver novedades|See new releases|新着を見る|Ver novidades|Voir les nouveautés|Vedi novità|Neues ansehen
Página perdida|Page not found|ページが見つかりません|Página não encontrada|Page introuvable|Pagina non trovata|Seite nicht gefunden
Esta página no existe.|This page doesn’t exist.|このページは存在しません。|Esta página não existe.|Cette page n’existe pas.|Questa pagina non esiste.|Diese Seite existiert nicht.
Volver al inicio|Back to home|ホームに戻る|Voltar ao início|Retour à l’accueil|Torna alla home|Zur Startseite
No se pudo cargar|Couldn’t load|読み込めませんでした|Não foi possível carregar|Chargement impossible|Impossibile caricare|Laden fehlgeschlagen
Comprueba tu conexión y vuelve a intentarlo.|Check your connection and try again.|接続を確認してください。|Verifique sua conexão e tente de novo.|Vérifiez votre connexion.|Controlla la connessione.|Prüfe deine Verbindung.
Ocultar a esta persona|Hide this person|このユーザーを隠す|Ocultar esta pessoa|Masquer cette personne|Nascondi questa persona|Person ausblenden
Informar|Report|報告|Denunciar|Signaler|Segnala|Melden
Publicaciones ocultas|Posts hidden|非表示にしました|Publicações ocultas|Publications masquées|Post nascosti|Beiträge ausgeblendet
Vistazo|Quick look|クイックビュー|Espiada|Aperçu|Anteprima|Vorschau
Sin sinopsis.|No synopsis.|あらすじなし。|Sem sinopse.|Pas de synopsis.|Nessuna trama.|Keine Inhaltsangabe.
No se pudo cargar la información.|Couldn’t load the details.|情報を読み込めませんでした。|Não foi possível carregar as informações.|Informations indisponibles.|Impossibile caricare le informazioni.|Infos konnten nicht geladen werden.
¿Qué te apetece?|What are you in the mood for?|今の気分は？|O que você quer?|De quoi avez-vous envie ?|Di cosa hai voglia?|Worauf hast du Lust?
Época|Era|年代|Época|Époque|Periodo|Zeit
Sorpréndeme|Surprise me|おまかせ|Me surpreenda|Surprenez-moi|Sorprendimi|Überrasch mich
Otra|Another|もう一度|Outra|Une autre|Un’altra|Noch eine
Da igual|Any|どれでも|Tanto faz|Peu importe|Indifferente|Egal
Corta|Short|短め|Curta|Courte|Breve|Kurz
Larga|Long|長め|Longa|Longue|Lunga|Lang
Reciente|Recent|最近|Recente|Récent|Recente|Aktuell
Clásico|Classic|名作|Clássico|Classique|Classico|Klassiker
Pura acción|Pure action|アクション全開|Pura ação|Pure action|Pura azione|Action pur
Reírme|Laugh|笑いたい|Rir|Rire|Ridere|Lachen
Llorar|Cry|泣きたい|Chorar|Pleurer|Piangere|Weinen
Relajarme|Relax|癒やされたい|Relaxar|Me détendre|Rilassarmi|Entspannen
Pasar miedo|Get scared|怖がりたい|Sentir medo|Frissonner|Avere paura|Gruseln
Pensar|Think|考えたい|Pensar|Réfléchir|Pensare|Nachdenken
Futuro|Future|未来|Futuro|Futur|Futuro|Zukunft
Deporte|Sport|スポーツ|Esporte|Sport|Sport|Sport
Dinos qué te apetece y elegimos por ti|Tell us your mood and we’ll pick|気分を選ぶとおすすめします|Diga o que quer e escolhemos|Dites votre envie, on choisit|Dicci cosa ti va e scegliamo noi|Sag uns deine Stimmung, wir wählen
Sin conexión. Se muestra lo guardado.|Offline. Showing saved content.|オフラインです。保存済みを表示中。|Sem conexão. Mostrando o salvo.|Hors ligne. Contenu enregistré.|Offline. Contenuti salvati.|Offline. Gespeichertes wird gezeigt.
Conexión recuperada|Back online|接続が回復しました|Conexão recuperada|Connexion rétablie|Di nuovo online|Wieder online
Esta página tarda demasiado|This page is taking too long|読み込みに時間がかかっています|Esta página está demorando|Cette page est trop longue|La pagina impiega troppo|Die Seite braucht zu lange
El servicio no responde ahora mismo.|The service isn’t responding.|サービスが応答しません。|O serviço não responde agora.|Le service ne répond pas.|Il servizio non risponde.|Der Dienst antwortet nicht.
No hay conexión a internet.|No internet connection.|インターネット接続がありません。|Sem conexão com a internet.|Pas de connexion internet.|Nessuna connessione.|Keine Internetverbindung.
Nada con esa mezcla|Nothing with that mix|該当なし|Nada com essa mistura|Rien avec ce mélange|Niente con questo mix|Nichts mit dieser Mischung
Cambia algo y vuelve a probar.|Change something and try again.|条件を変えてみてください。|Mude algo e tente de novo.|Changez un critère.|Cambia qualcosa e riprova.|Ändere etwas und versuche es erneut.
Subtítulos en español activados|Spanish subtitles on|スペイン語字幕オン|Legendas em espanhol ativadas|Sous-titres espagnols activés|Sottotitoli spagnoli attivi|Spanische Untertitel an
Sin|None|なし|Nenhum|Aucun|Nessuno|Keiner
Suave|Soft|薄い|Suave|Léger|Leggero|Leicht
Fuerte|Strong|濃い|Forte|Fort|Forte|Stark
Imagen|Picture|映像|Imagem|Image|Immagine|Bild
Este episodio todavía no está disponible aquí.|This episode isn’t available here yet.|このエピソードはまだ利用できません。|Este episódio ainda não está disponível aqui.|Cet épisode n’est pas encore disponible ici.|Questo episodio non è ancora disponibile qui.|Diese Folge ist hier noch nicht verfügbar.
Este episodio todavía no está disponible aquí. Puedes verlo en:|This episode isn’t available here yet. You can watch it on:|このエピソードはまだ利用できません。こちらで視聴できます：|Este episódio ainda não está disponível aqui. Você pode assistir em:|Cet épisode n’est pas encore disponible ici. Vous pouvez le regarder sur :|Questo episodio non è ancora disponibile qui. Puoi guardarlo su:|Diese Folge ist hier noch nicht verfügbar. Du kannst sie hier ansehen:
Este título todavía no está disponible aquí.|This title isn’t available here yet.|この作品はまだ利用できません。|Este título ainda não está disponível aqui.|Ce titre n’est pas encore disponible ici.|Questo titolo non è ancora disponibile qui.|Dieser Titel ist hier noch nicht verfügbar.
Este título todavía no está disponible aquí. Puedes verlo en:|This title isn’t available here yet. You can watch it on:|まだ利用できません。視聴できるサービス：|Ainda não disponível aqui. Você pode ver em:|Pas encore disponible ici. Regardez-le sur :|Non ancora disponibile. Puoi guardarlo su:|Noch nicht verfügbar. Du findest ihn bei:
Aún no disponible|Not available yet|未配信|Ainda não disponível|Pas encore disponible|Non ancora disponibile|Noch nicht verfügbar
Bloqueo de red / ISP|Network / ISP block|ネットワーク / ISP ブロック|Bloqueio de rede / ISP|Blocage réseau / FAI|Blocco di rete / ISP|Netzwerk- / ISP-Sperre
Error de reproducción|Playback error|再生エラー|Erro de reprodução|Erreur de lecture|Errore di riproduzione|Wiedergabefehler
Activar DNS Anti-bloqueo|Enable Anti-Block DNS|ブロック回避DNSを有効化|Ativar DNS antibloqueio|Activer le DNS antiblocage|Attiva DNS anti-blocco|Anti-Sperr-DNS aktivieren
DNS Anti-bloqueo activado|Anti-Block DNS enabled|ブロック回避DNSを有効にしました|DNS antibloqueio ativado|DNS antiblocage activé|DNS anti-blocco attivato|Anti-Sperr-DNS aktiviert
Comprueba tu conexión Wi-Fi o datos móviles e inténtalo de nuevo.|Check your Wi-Fi or mobile data connection and try again.|Wi-Fiまたはモバイルデータ接続を確認してもう一度お試しください。|Verifique sua conexão Wi-Fi ou dados móveis e tente novamente.|Vérifie ta connexion Wi-Fi ou tes données mobiles et réessaie.|Controlla la connessione Wi-Fi o i dati mobili e riprova.|Prüfe deine WLAN- oder Mobilfunkverbindung und versuche es erneut.
Este episodio aún no se ha emitido.|This episode hasn't aired yet.|このエピソードはまだ放送されていません。|Este episódio ainda não foi exibido.|Cet épisode n'a pas encore été diffusé.|Questo episodio non è ancora andato in onda.|Diese Folge wurde noch nicht ausgestrahlt.
La conexión con la fuente falló. Si tu ISP bloquea las fuentes, activa DNS Anti-bloqueo y reintenta.|Source connection failed. If your ISP blocks sources, enable Anti-Block DNS and retry.|ソースへの接続に失敗しました。ISPがブロックしている場合は、ブロック回避DNSを有効にして再試行してください。|A conexão com a fonte falhou. Se seu ISP bloquear fontes, ative o DNS antibloqueio e tente novamente.|La connexion à la source a échoué. Si ton FAI bloque les sources, active le DNS antiblocage et réessaie.|Connessione alla fonte non riuscita. Se il tuo ISP blocca le fonti, attiva il DNS anti-blocco e riprova.|Verbindung zur Quelle fehlgeschlagen. Wenn dein Anbieter blockiert, aktiviere Anti-Sperr-DNS und versuche es erneut.
Este episodio todavía no está disponible en las fuentes. Prueba otro episodio o vuelve más tarde.|This episode isn't available from sources yet. Try another episode or check back later.|このエピソードはまだソースで利用できません。別のエピソードを試すか、後でもう一度お試しください。|Este episódio ainda não está disponível nas fontes. Tente outro episódio ou volte mais tarde.|Cet épisode n'est pas encore disponible sur les sources. Essaie un autre épisode ou reviens plus tard.|Questo episodio non è ancora disponibile sulle fonti. Prova un altro episodio o riprova più tardi.|Diese Folge ist bei den Quellen noch nicht verfügbar. Probiere eine andere Folge oder schau später wieder vorbei.
Lista|List|リスト|Lista|Liste|Lista|Liste
Nivel|Level|レベル|Nível|Niveau|Livello|Level
Novato|Newcomer|新人|Novato|Débutant|Novizio|Neuling
Negro|Black|ブラック|Preto|Noir|Nero|Schwarz
Ver ahora|Watch now|今すぐ見る|Assistir agora|Regarder|Guarda ora|Jetzt ansehen
Ver más|Show more|もっと見る|Ver mais|Voir plus|Mostra altro|Mehr anzeigen
Ver más episodios|More episodes|もっと見る|Mais episódios|Plus d’épisodes|Altri episodi|Mehr Folgen
Anime en HD|Anime in HD|HDのアニメ|Anime em HD|Anime en HD|Anime in HD|Anime in HD
Subtítulos y doblaje en tu idioma, episodios del día.|Subtitles and dubs in your language, episodes the day they air.|あなたの言語の字幕と吹き替え、最新話も当日に。|Legendas e dublagem no seu idioma, episódios no dia.|Sous-titres et doublage dans ta langue, épisodes le jour même.|Sottotitoli e doppiaggio nella tua lingua, episodi in giornata.|Untertitel und Synchro in deiner Sprache, Folgen am selben Tag.
Manga y manhwa|Manga and manhwa|マンガとマンファ|Mangá e manhwa|Manga et manhwa|Manga e manhwa|Manga und Manhwa
Capítulos al día, en un lector hecho para leer.|Up-to-date chapters in a reader made for reading.|最新話を読みやすいリーダーで。|Capítulos em dia, num leitor feito para ler.|Chapitres à jour, dans un lecteur pensé pour lire.|Capitoli aggiornati, in un lettore fatto per leggere.|Aktuelle Kapitel in einem Reader zum Lesen.
Sin conexión|Offline|オフライン|Offline|Hors ligne|Offline|Offline
Guarda episodios y capítulos para verlos donde quieras.|Save episodes and chapters to watch anywhere.|エピソードとチャプターを保存してどこでも。|Salve episódios e capítulos para ver onde quiser.|Garde épisodes et chapitres pour les voir partout.|Salva episodi e capitoli per vederli ovunque.|Speichere Folgen und Kapitel für unterwegs.
Arrastra para explorar|Drag to explore|ドラッグして探索|Arraste para explorar|Faites glisser pour explorer|Trascina per esplorare|Zum Erkunden ziehen
Fuentes y add-ons|Sources and add-ons|ソースとアドオン|Fontes e add-ons|Sources et modules|Fonti e add-on|Quellen und Add-ons
Integrada|Built in|内蔵|Integrada|Intégrée|Integrata|Integriert
Se conecta a {n} webs|Connects to {n} sites|{n}件のサイトに接続|Conecta-se a {n} sites|Se connecte à {n} sites|Si collega a {n} siti|Verbindet sich mit {n} Seiten
Las fuentes apagadas no se usan al buscar capítulos.|Switched-off sources aren't used when looking for chapters.|オフのソースはチャプター検索に使われません。|Fontes desligadas não são usadas ao buscar capítulos.|Les sources désactivées ne servent pas à chercher les chapitres.|Le fonti spente non vengono usate per cercare i capitoli.|Ausgeschaltete Quellen werden bei der Kapitelsuche nicht genutzt.
Actualizado|Updated|更新|Atualizado|Mis à jour|Aggiornato|Aktualisiert
Más antiguos|Oldest first|古い順|Mais antigos|Plus anciens|Meno recenti|Älteste zuerst
Más recientes|Newest first|新しい順|Mais recentes|Plus récents|Più recenti|Neueste zuerst
Orden para verla|Watch order|視聴順|Ordem para assistir|Ordre de visionnage|Ordine di visione|Reihenfolge
Superpoderes|Super power|超能力|Superpoderes|Super-pouvoirs|Superpoteri|Superkräfte
Elegido para Green|Picked for you|あなたへのおすすめ|Escolhido para você|Choisi pour vous|Scelto per te|Für dich
Selección de hoy|Today’s picks|今日のおすすめ|Seleção de hoje|Sélection du jour|Scelte di oggi|Heute empfohlen
Novedades de la temporada|New this season|今期の新作|Novidades da temporada|Nouveautés de la saison|Novità di stagione|Neu diese Saison
Para un maratón de fin de semana|For a weekend marathon|週末に一気見|Para maratonar no fim de semana|Pour un marathon du week-end|Per una maratona nel weekend|Fürs Wochenende
Clásicos de siempre|All-time classics|不朽の名作|Clássicos de sempre|Grands classiques|Classici di sempre|Zeitlose Klassiker
En directo|Live|ライブ|Ao vivo|En direct|In diretta|Live
Se unió en|Joined|登録|Entrou em|Membre depuis|Iscritto da|Dabei seit
Empieza tu noche|Complete your profile|プロフィールを完成|Complete seu perfil|Complétez votre profil|Completa il profilo|Profil vervollständigen
Cuatro pasos rápidos para un perfil que sea de verdad tuyo; cada uno suma XP.|Four quick steps to make it yours; each one earns XP.|4つのステップでXPを獲得。|Quatro passos rápidos; cada um rende XP.|Quatre étapes rapides, chacune rapporte de l’XP.|Quattro passi veloci, ognuno vale XP.|Vier kurze Schritte, jeder bringt XP.
Mira tu primer episodio|Watch your first episode|最初の1話を見る|Assista ao primeiro episódio|Regardez votre premier épisode|Guarda il primo episodio|Erste Folge ansehen
Lo que sea: Seguir viendo lo recuerda|Anything: Continue Watching remembers it|「続きを見る」に保存されます|Qualquer um: fica em Continuar assistindo|N’importe lequel, la reprise s’en souvient|Uno qualsiasi: resta in Continua|Egal welche: Weiterschauen merkt sie sich
Añade 3 series a tu biblioteca|Add 3 shows to your library|3作品をライブラリに追加|Adicione 3 séries à biblioteca|Ajoutez 3 séries|Aggiungi 3 serie|3 Serien hinzufügen
Usa + en cualquier póster|Use + on any poster|ポスターの＋で追加|Use + em qualquer pôster|Touchez + sur une affiche|Usa + su una locandina|Tippe auf + bei einem Poster
Activa un recordatorio|Turn on a reminder|リマインダーをオン|Ative um lembrete|Activez un rappel|Attiva un promemoria|Erinnerung einschalten
Toca la campana de una serie para enterarte de los nuevos episodios|Tap a show’s bell to hear about new episodes|ベルで新着を通知|Toque no sino de uma série para saber dos novos episódios|Touchez la cloche d’une série|Tocca la campanella di una serie|Tippe auf die Glocke einer Serie
Contado en este dispositivo mientras hay un episodio abierto|Counted on this device while an episode is open|この端末での視聴時間|Contado neste aparelho com um episódio aberto|Compté sur cet appareil|Conteggiato su questo dispositivo|Auf diesem Gerät gezählt
días seguidos|day streak|日連続|dias seguidos|jours d’affilée|giorni di fila|Tage in Folge
vistos en 7 días|watched in 7 days|7日間の視聴|vistos em 7 dias|vus en 7 jours|visti in 7 giorni|in 7 Tagen
género top de la semana|top genre this week|今週のジャンル|gênero da semana|genre de la semaine|genere della settimana|Genre der Woche
Cazador de episodios|Episode Hunter|エピソードハンター|Caçador de episódios|Chasseur d’épisodes|Cacciatore di episodi|Folgenjäger
Turno de noche|Night Shift|夜勤|Turno da noite|Nuit blanche|Turno di notte|Nachtschicht
Hasta el final|Finisher|完走者|Até o fim|Jusqu’au bout|Fino in fondo|Bis zum Schluss
Coleccionista|Collector|コレクター|Colecionador|Collectionneur|Collezionista|Sammler
Explorador|Explorer|探検家|Explorador|Explorateur|Esploratore|Entdecker
Búho nocturno|Night Owl|夜更かし|Coruja|Oiseau de nuit|Nottambulo|Nachteule
Políglota|Polyglot|マルチリンガル|Poliglota|Polyglotte|Poliglotta|Polyglott
Voz de la noche|Voice of the Night|夜の声|Voz da noite|Voix de la nuit|Voce della notte|Stimme der Nacht
Anfitrión|Host|ホスト|Anfitrião|Hôte|Padrone di casa|Gastgeber
Buen gusto|Taste Maker|目利き|Bom gosto|Bon goût|Buon gusto|Guter Geschmack
Episodios vistos|Episodes watched|視聴話数|Episódios vistos|Épisodes vus|Episodi visti|Gesehene Folgen
Horas vistas|Hours watched|視聴時間|Horas assistidas|Heures vues|Ore viste|Gesehene Stunden
Series completadas|Shows completed|完走作品|Séries concluídas|Séries terminées|Serie completate|Abgeschlossene Serien
Títulos en tu biblioteca|Titles in your library|ライブラリの作品|Títulos na biblioteca|Titres en bibliothèque|Titoli in libreria|Titel in der Mediathek
Géneros distintos|Different genres|ジャンル数|Gêneros diferentes|Genres différents|Generi diversi|Verschiedene Genres
Episodios empezados de madrugada|Episodes started after midnight|深夜の視聴|Episódios de madrugada|Épisodes après minuit|Episodi dopo mezzanotte|Folgen nach Mitternacht
Series vistas con subtítulos y doblaje|Shows watched subbed and dubbed|字幕と吹替で視聴|Vistas com legenda e dublagem|Vues en VO et VF|Viste con sottotitoli e doppiaggio|Mit Untertitel und Synchro
Comentarios publicados|Comments posted|コメント数|Comentários publicados|Commentaires publiés|Commenti pubblicati|Kommentare
Salas creadas|Rooms hosted|作成ルーム|Salas criadas|Salons créés|Stanze create|Räume erstellt
Bloqueada|Locked|未獲得|Bloqueada|Verrouillé|Bloccata|Gesperrt
Bronce|Bronze|ブロンズ|Bronze|Bronze|Bronzo|Bronze
Plata|Silver|シルバー|Prata|Argent|Argento|Silber
Mítica|Mythic|ミシック|Mítica|Mythique|Mitica|Mythisch
Aún no has visto nada|Nothing watched yet|まだ視聴なし|Nada assistido ainda|Rien vu pour l’instant|Ancora niente|Noch nichts gesehen
Los episodios aparecen aquí cuando los ves.|Episodes show up here as you watch.|視聴するとここに表示されます。|Os episódios aparecem aqui.|Les épisodes vus apparaissent ici.|Gli episodi visti appaiono qui.|Gesehene Folgen erscheinen hier.
Aún no tienes favoritos|No favorites yet|お気に入りなし|Sem favoritos ainda|Aucun favori|Nessun preferito|Keine Favoriten
Pulsa + en cualquier ficha y elige Favorito.|Tap + on any title and pick Favorite.|作品ページの＋から追加。|Toque em + e escolha Favorito.|Touchez + puis Favori.|Tocca + e scegli Preferito.|Tippe + und wähle Favorit.
Luz del vídeo alrededor del reproductor.|Video light around the player.|動画の光を周囲に表示。|Luz do vídeo ao redor do player.|Lumière de la vidéo autour du lecteur.|Luce del video intorno al player.|Videolicht um den Player.
Gestos en el reproductor|Player gestures|プレーヤーのジェスチャー|Gestos no player|Gestes du lecteur|Gesti nel player|Player-Gesten
Desliza izquierda para brillo, derecha para volumen o mantén pulsado para velocidad 2×.|Swipe left for brightness, right for volume, or press and hold for 2× speed.|左スワイプで明るさ、右で音量、長押しで2倍速。|Deslize à esquerda para brilho, à direita para volume ou segure para 2×.|Glissez à gauche pour la luminosité, à droite pour le volume, ou maintenez pour 2×.|Scorri a sinistra per luminosità, a destra per volume o tieni premuto per 2×.|Links wischen für Helligkeit, rechts für Lautstärke oder halten für 2×.
Imagen en imagen automática (PiP)|Automatic Picture-in-Picture (PiP)|自動ピクチャー・イン・ピクチャー (PiP)|Picture-in-Picture automático (PiP)|Image dans l’image automatique (PiP)|Picture-in-Picture automatico (PiP)|Automatisches Bild-im-Bild (PiP)
Minimiza el vídeo en una ventana flotante al salir al inicio mientras reproduce.|Shrinks video into a floating window when leaving to Home while playing.|再生中にホームへ戻ると小窓で再生を続けます。|Minimiza o vídeo em janela flutuante ao sair para o início.|Réduit la vidéo en fenêtre flottante en quittant vers l’accueil.|Riduce il video in finestra mobile uscendo alla Home.|Verkleinert das Video beim Wechseln zum Startbildschirm.
Saltar intro y outro automáticamente|Auto-skip intros and outros|OP・EDを自動スキップ|Pular abertura e encerramento automaticamente|Passer automatiquement intro et outro|Salta automaticamente intro e outro|Intro & Outro automatisch überspringen
Salta la apertura y el cierre en cuanto aparecen.|Skips opening and ending credits as soon as they start.|オープニングとエンディングが始まると自動でスキップします。|Pula abertura e encerramento assim que começam.|Passe le générique dès qu’il commence.|Salta sigle appena iniziano.|Überspringt Vor- und Abspann sofort.
Brillo|Brightness|明るさ|Brilho|Luminosité|Luminosità|Helligkeit
Brillo del vídeo|Video brightness|映像の明るさ|Brilho do vídeo|Luminosité vidéo|Luminosità video|Videohelligkeit
Desconectado|Disconnected|未接続|Desconectado|Déconnecté|Disconnesso|Getrennt
Conectar|Connect|接続|Conectar|Connecter|Connetti|Verbinden
opcional|optional|任意|opcional|optionnel|opzionale|optional
Volumen|Volume|音量|Volume|Volume|Volume|Lautstärke
Intro saltada|Intro skipped|OPをスキップしました|Abertura pulada|Intro passée|Intro saltata|Intro übersprungen
Películas vistas|Movies watched|視聴した映画|Filmes assistidos|Films vus|Film visti|Gesehene Filme
Series turcas|Turkish Series|トルコドラマ|Séries turcas|Séries turques|Serie turche|Türkische Serien
Series y películas turcas con subtítulos en HD y Full HD|Turkish TV shows & movies with HD and Full HD subtitles|HD・フルHD字幕付きトルコドラマ＆映画|Séries e filmes turcos com legendas em HD e Full HD|Séries et films turcs avec sous-titres HD et Full HD|Serie e film turchi con sottotitoli in HD e Full HD|Türkische Serien & Filme mit HD- und Full-HD-Untertiteln
Buscar series o películas turcas…|Search Turkish series or movies…|トルコのドラマや映画を検索…|Buscar séries ou filmes turcos…|Rechercher des séries ou films turcs…|Cerca serie o film turchi…|Türkische Serien oder Filme suchen…
Turco|Turkish|トルコ語|Turco|Turc|Turco|Türkisch
Coreano|Korean|韓国語|Coreano|Coréen|Coreano|Koreanisch
Catálogo|Catalog|カタログ|Catálogo|Catalogue|Catalogo|Katalog
Volver a la serie|Back to series|シリーズに戻る|Voltar para a série|Retour à la série|Torna alla serie|Zurück zur Serie
Cargando vídeo…|Loading video…|動画を読み込み中…|Carregando vídeo…|Chargement de la vidéo…|Caricamento video…|Video wird geladen…
No hay episodios disponibles todavía.|No episodes available yet.|まだエピソードがありません。|Ainda não há episódios disponíveis.|Aucun épisode disponible pour le moment.|Nessun episodio disponibile.|Noch keine Folgen verfügbar.
No se pudo cargar este episodio.|Could not load this episode.|このエピソードを読み込めませんでした。|Não foi possível carregar este episódio.|Impossible de charger cet épisode.|Impossibile caricare questo episodio.|Diese Folge konnte nicht geladen werden.
Error de conexión|Connection error|接続エラー|Erro de conexão|Erreur de connexion|Errore di connessione|Verbindungsfehler
Sincronizar ahora|Sync now|今すぐ同期|Sincronizar agora|Synchroniser maintenant|Sincronizza ora|Jetzt synchronisieren
Desconectar|Disconnect|連携解除|Desconectar|Déconnecter|Scollega|Trennen
Cuenta desconectada.|Account disconnected.|アカウントの連携を解除しました。|Conta desconectada.|Compte déconnecté.|Account scollegato.|Konto getrennt.
Usuario de MyAnimeList|MyAnimeList username|MyAnimeListユーザー名|Usuário do MyAnimeList|Nom d’utilisateur MyAnimeList|Nome utente MyAnimeList|MyAnimeList-Benutzername
Token OAuth2 de MAL (opcional, para envío automático)|MAL OAuth2 Token (optional, for auto-push)|MAL OAuth2トークン（自動同期用・任意）|Token OAuth2 do MAL (opcional, para envio automático)|Jeton OAuth2 MAL (optionnel, pour envoi auto)|Token OAuth2 MAL (opzionale, per invio auto)|MAL-OAuth2-Token (optional, für Auto-Sync)
Sincroniza tu biblioteca y episodios vistos desde tu cuenta de MyAnimeList (usuario público o token OAuth para listas privadas y envío automático).|Sync your library and watched episodes from MyAnimeList (public username, or OAuth token for private lists and automatic progress push).|MyAnimeListからライブラリと視聴済みエピソードを同期します（公開ユーザー名、または非公開リスト・自動同期用のOAuthトークン）。|Sincronize sua biblioteca e episódios assistidos do MyAnimeList (usuário público ou token OAuth para listas privadas e envio automático).|Synchronisez votre bibliothèque et vos épisodes vus depuis MyAnimeList (pseudo public ou jeton OAuth).|Sincronizza la tua libreria e gli episodi visti da MyAnimeList (nome utente pubblico o token OAuth).|Synchronisiere deine Bibliothek und gesehene Folgen von MyAnimeList (öffentlicher Benutzername oder OAuth-Token).
Enviar progreso automáticamente a MAL|Auto-push progress to MAL|MALへ進行状況を自動送信|Enviar progresso automaticamente para o MAL|Envoyer automatiquement la progression vers MAL|Invia automaticamente i progressi a MAL|Fortschritt automatisch an MAL senden
Actualiza tus episodios vistos en MyAnimeList al terminar cada episodio.|Updates watched episodes on MyAnimeList when you finish an episode.|エピソード視聴完了時にMyAnimeListの視聴話数を自動更新します。|Atualiza episódios assistidos no MyAnimeList ao concluir cada episódio.|Met à jour les épisodes vus sur MyAnimeList à la fin de chaque épisode.|Aggiorna gli episodi visti su MyAnimeList al termine di ogni episodio.|Aktualisiert gesehene Folgen auf MyAnimeList nach jeder Folge.
Sincroniza tu historial y progreso de Anime, Películas y Series con tu cuenta de SIMKL.|Sync your Anime, Movies, and TV Shows watch history and progress with your SIMKL account.|SIMKLアカウントでアニメ・映画・ドラマの視聴履歴と進行状況を同期します。|Sincronize seu histórico e progresso de Anime, Filmes e Séries com sua conta SIMKL.|Synchronisez votre historique d’animés, films et séries avec votre compte SIMKL.|Sincronizza la cronologia di Anime, Film e Serie con il tuo account SIMKL.|Synchronisiere deinen Anime-, Film- und Serienverlauf mit deinem SIMKL-Konto.
Enviar progreso automáticamente a SIMKL|Auto-push progress to SIMKL|SIMKLへ進行状況を自動送信|Enviar progresso automaticamente para o SIMKL|Envoyer automatiquement la progression vers SIMKL|Invia automaticamente i progressi a SIMKL|Fortschritt automatisch an SIMKL senden
Registra episodios y películas vistas en SIMKL automáticamente.|Automatically logs watched episodes and movies to SIMKL.|視聴したエピソードや映画をSIMKLに自動記録します。|Registra episódios e filmes assistidos no SIMKL automaticamente.|Enregistre automatiquement les épisodes et films vus sur SIMKL.|Registra automaticamente episodi e film visti su SIMKL.|Protokolliert gesehene Folgen und Filme automatisch bei SIMKL.
Conectando con MyAnimeList…|Connecting to MyAnimeList…|MyAnimeListに接続中…|Conectando ao MyAnimeList…|Connexion à MyAnimeList…|Connessione a MyAnimeList…|Verbindung zu MyAnimeList…
Conectando con SIMKL…|Connecting to SIMKL…|SIMKLに接続中…|Conectando ao SIMKL…|Connexion à SIMKL…|Connessione a SIMKL…|Verbindung zu SIMKL…
Descargando historial de Anime, Películas y Series…|Downloading Anime, Movies & TV history…|アニメ・映画・ドラマの履歴を取得中…|Baixando histórico de Anime, Filmes e Séries…|Téléchargement de l’historique…|Download cronologia…|Verlauf wird geladen…
Vinculando catálogo con AniList…|Matching catalog with AniList…|AniListカタログと照合中…|Vinculando catálogo com AniList…|Association avec AniList…|Abbinamento catalogo…|Katalog wird abgeglichen…
Sincronizado:|Synced:|同期完了:|Sincronizado:|Synchronisé :|Sincronizzato:|Synchronisiert:
Escribe tu usuario de MyAnimeList o pega tu token.|Enter your MyAnimeList username or paste your token.|MyAnimeListのユーザー名またはトークンを入力してください。|Digite seu usuário do MyAnimeList ou cole seu token.|Saisissez votre pseudo MyAnimeList ou collez votre jeton.|Inserisci il nome utente MyAnimeList o incolla il token.|Gib deinen MyAnimeList-Benutzernamen ein oder füge dein Token ein.
Usuario de MyAnimeList no encontrado o lista privada.|MyAnimeList user not found or list is private.|MyAnimeListユーザーが見つからないか非公開リストです。|Usuário do MyAnimeList não encontrado ou lista privada.|Utilisateur MyAnimeList introuvable ou liste privée.|Utente MyAnimeList non trovato o lista privata.|MyAnimeList-Benutzer nicht gefunden oder Liste privat.
No se encontraron animes en tu lista de MyAnimeList.|No anime found in your MyAnimeList.|MyAnimeListにアニメが見つかりませんでした。|Nenhum anime encontrado na sua lista do MyAnimeList.|Aucun animé trouvé dans votre liste MyAnimeList.|Nessun anime trovato nella tua lista MyAnimeList.|Kein Anime in deiner MyAnimeList gefunden.
Error al sincronizar MyAnimeList.|Failed to sync MyAnimeList.|MyAnimeListの同期に失敗しました。|Falha ao sincronizar MyAnimeList.|Échec de synchronisation MyAnimeList.|Errore nella sincronizzazione MyAnimeList.|MyAnimeList-Synchronisierung fehlgeschlagen.
Introduce tu SIMKL Client ID y tu Access Token para sincronizar.|Enter your SIMKL Client ID and Access Token to sync.|同期するにはSIMKL Client IDとAccess Tokenを入力してください。|Insira seu SIMKL Client ID e Access Token para sincronizar.|Saisissez votre SIMKL Client ID et votre jeton d’accès.|Inserisci SIMKL Client ID e Access Token per sincronizzare.|Gib deine SIMKL Client ID und dein Access Token ein.
Error al sincronizar SIMKL.|Failed to sync SIMKL.|SIMKLの同期に失敗しました。|Falha ao sincronizar SIMKL.|Échec de synchronisation SIMKL.|Errore nella sincronizzazione SIMKL.|SIMKL-Synchronisierung fehlgeschlagen.
Reproducir el siguiente episodio automáticamente|Play next episode automatically|次の話を自動再生|Reproduzir próximo episódio automaticamente|Lire l’épisode suivant automatiquement|Riproduci il prossimo automaticamente|Nächste Folge automatisch
Pasa al siguiente episodio al terminar el actual.|Moves on when the episode ends.|終了後に次へ進みます。|Passa ao próximo ao terminar.|Passe au suivant à la fin.|Passa al prossimo alla fine.|Weiter, wenn die Folge endet.
Saltar aperturas y créditos|Skip intros and credits|OP・EDをスキップ|Pular aberturas e créditos|Passer génériques|Salta sigle e titoli|Intro und Abspann überspringen
Omite automáticamente las aperturas y los créditos.|Skips intros and credits automatically.|自動でスキップします。|Pula automaticamente.|Passe automatiquement les génériques.|Salta automaticamente le sigle.|Überspringt sie automatisch.
Seguir viendo retoma el episodio justo donde lo dejaste.|Continue Watching resumes right where you stopped.|前回の続きから再生。|Retoma exatamente de onde parou.|Reprend là où vous étiez.|Riprende da dove eri.|Setzt genau dort fort.
Vista previa automática|Automatic preview|自動プレビュー|Prévia automática|Aperçu automatique|Anteprima automatica|Automatische Vorschau
Calidad de vídeo|Video quality|画質|Qualidade do vídeo|Qualité vidéo|Qualità video|Videoqualität
Ahorro de datos móviles|Mobile data saver|データ節約|Economia de dados|Économie de données|Risparmio dati|Datensparmodus
Con datos móviles, como máximo 480p.|On mobile data, 480p at most.|モバイル通信は最大480p。|Com dados móveis, até 480p.|480p max en données mobiles.|Con dati mobili, max 480p.|Mobil höchstens 480p.
No|No|いいえ|Não|Non|No|Nein
Sí|Yes|はい|Sim|Oui|Sì|Ja
Pasar el banner solo|Auto-advance banner|バナー自動切替|Avançar banner sozinho|Défilement auto de la bannière|Banner automatico|Banner automatisch
Se nota al volver a abrir Inicio.|Applies next time you open Home.|次にホームを開くと反映。|Vale ao abrir o Início de novo.|Visible au prochain affichage.|Visibile riaprendo Home.|Gilt beim nächsten Öffnen.
Sinopsis en el banner|Synopsis on the banner|バナーにあらすじ|Sinopse no banner|Synopsis sur la bannière|Trama nel banner|Inhalt im Banner
Etiquetas «Top» en los más vistos|Top badges on most watched|「Top」バッジ|Selos Top nos mais vistos|Badges Top|Etichette Top|Top-Abzeichen
Ámbar|Amber|アンバー|Âmbar|Ambre|Ambra|Bernstein
Tipo de letra|Font|フォント|Fonte|Police|Carattere|Schrift
Color de acento|Accent color|アクセントカラー|Cor de destaque|Couleur d’accent|Colore d’accento|Akzentfarbe
Color de la ilustración|Artwork color|アートの色|Cor da ilustração|Couleur de l’illustration|Colore dell’illustrazione|Farbe der Illustration
Adapta el color de la página a cada serie.|Matches the page color to each show.|作品に合わせて色を変更。|Adapta a cor a cada série.|Adapte la couleur à chaque série.|Adatta il colore a ogni serie.|Passt die Farbe an.
Desactiva animaciones, transiciones y tráileres de fondo.|Turns off animations, transitions and background trailers.|アニメーションを無効化。|Desativa animações e trailers.|Désactive les animations.|Disattiva le animazioni.|Schaltet Animationen aus.
Inicio en|Start on|起動時の画面|Iniciar em|Démarrer sur|Avvia su|Starten mit
Formato de 24 horas|24-hour time|24時間表示|Formato de 24 horas|Format 24 heures|Formato 24 ore|24-Stunden-Format
Restablecer los ajustes|Reset settings|設定をリセット|Redefinir configurações|Réinitialiser les réglages|Ripristina impostazioni|Einstellungen zurücksetzen
Avisos de nuevos episodios|New episode alerts|新着エピソード通知|Avisos de novos episódios|Alertes nouveaux épisodes|Avvisi nuovi episodi|Hinweise zu neuen Folgen
Los estrenos de tu biblioteca y de las series que sigues aparecen en la campana.|Releases from shows you follow appear in the bell.|フォロー作品の新着をベルに表示。|Estreias das suas séries aparecem no sino.|Les sorties suivies apparaissent dans la cloche.|Le uscite seguite appaiono nella campanella.|Neues deiner Serien erscheint in der Glocke.
Novedades de RE:OTAKU|RE:OTAKU news|RE:OTAKUのお知らせ|Novidades do RE:OTAKU|Nouveautés RE:OTAKU|Novità RE:OTAKU|RE:OTAKU-Neuigkeiten
Temporada, doblaje, joyas, maratones y clásicos.|Season, dub, gems, marathons and classics.|今期・吹替・名作など。|Temporada, dublagem, joias e clássicos.|Saison, doublage, pépites, classiques.|Stagione, doppiaggio, gemme, classici.|Saison, Synchro, Tipps, Klassiker.
Orden al abrir Explorar|Default sort in Browse|初期の並び順|Ordem ao abrir Explorar|Tri par défaut|Ordine iniziale|Standardsortierung
Evita spoilers. El último que viste se ve normal.|Avoids spoilers. Your last one stays visible.|ネタバレ防止。|Evita spoilers.|Évite les spoilers.|Evita spoiler.|Vermeidet Spoiler.
Navegación discreta|Discreet browsing|目立たない表示|Navegação discreta|Navigation discrète|Navigazione discreta|Diskret
Por si alguien mira tu pantalla.|In case someone looks at your screen.|画面を見られるときに。|Caso alguém olhe sua tela.|Si quelqu’un regarde l’écran.|Se qualcuno guarda lo schermo.|Falls jemand zuschaut.
Borrar historial de reproducción|Clear watch history|視聴履歴を消去|Limpar histórico|Effacer l’historique|Cancella cronologia|Verlauf löschen
Restablecer no toca tu lista, tu historial ni tu cuenta.|Resetting keeps your list, history and account.|リストや履歴は残ります。|Não afeta sua lista, histórico ou conta.|Ne touche ni liste, ni historique, ni compte.|Non tocca lista, cronologia o account.|Liste, Verlauf und Konto bleiben.
Descargar una copia en JSON|Download a JSON copy|JSONで保存|Baixar cópia em JSON|Télécharger une copie JSON|Scarica copia JSON|JSON-Kopie laden
Borrar datos de este dispositivo|Delete data on this device|この端末のデータを削除|Apagar dados deste aparelho|Effacer les données de l’appareil|Elimina dati dal dispositivo|Daten auf diesem Gerät löschen
Limpieza automática|Automatic cleanup|自動クリーンアップ|Limpeza automática|Nettoyage automatique|Pulizia automatica|Automatische Bereinigung
Borra imágenes y listas guardadas. Tu biblioteca, historial y ajustes no se tocan.|Clears cached images and lists. Library, history and settings stay.|キャッシュのみ削除。|Apaga cache. Biblioteca e histórico ficam.|Vide le cache, garde vos données.|Svuota la cache, conserva i dati.|Leert den Cache, Daten bleiben.
El tamaño, el color, el borde y el formato se aplican al abrir el siguiente episodio. El resto, al momento.|Size, color, edge and format apply on the next episode. The rest, right away.|サイズ・色・縁は次回から適用。|Tamanho, cor e borda valem no próximo episódio.|Taille, couleur et contour au prochain épisode.|Dimensione, colore e bordo dal prossimo episodio.|Größe, Farbe und Kontur ab der nächsten Folge.
Inglés|English|英語|Inglês|Anglais|Inglese|Englisch
Español|Spanish|スペイン語|Espanhol|Espagnol|Spagnolo|Spanisch
Estamos en beta|We’re in beta|ベータ版です|Estamos em beta|Nous sommes en bêta|Siamo in beta|Wir sind in der Beta
Elige tu idioma|Choose your language|言語を選択|Escolha seu idioma|Choisissez votre langue|Scegli la lingua|Wähle deine Sprache
Se usará en la app y en los subtítulos. Puedes cambiarlo en Ajustes.|Used for the app and subtitles. You can change it in Settings.|アプリと字幕に使われます。設定で変更できます。|Será usado no app e nas legendas. Você pode mudar em Configurações.|Utilisée pour l’app et les sous-titres. Modifiable dans Paramètres.|Usata per l’app e i sottotitoli. Puoi cambiarla in Impostazioni.|Gilt für App und Untertitel. Du kannst sie in den Einstellungen ändern.
Todo tu anime, cine, series y manga, en tu idioma.|All your anime, movies, TV shows & manga, in your language.|アニメ・映画・シリーズ・マンガを、あなたの言語でひとつに。|Todo o seu anime, filmes, séries e mangá, no seu idioma.|Tous vos animes, films, séries et mangas, dans votre langue.|Tutti i tuoi anime, film, serie TV e manga, nella tua lingua.|All deine Anime, Filme, Serien und Manga, in deiner Sprache.
Termina a las|Ends at|終了予定|Termina às|Finit à|Finisce alle|Endet um
Mira anime, películas o series en sincronía con tus amigos.|Watch anime, movies or TV shows in sync with your friends.|友達とアニメ・映画・シリーズを同時視聴。|Assista anime, filmes ou séries em sincronia com amigos.|Regardez anime, films ou séries en synchro avec vos amis.|Guarda anime, film o serie in sincronia con gli amici.|Schau Anime, Filme oder Serien synchron mit Freunden.
Buscar título|Search title|タイトルを検索|Buscar título|Rechercher un titre|Cerca titolo|Titel suchen
Anime, película o serie…|Anime, movie or TV show…|アニメ・映画・シリーズ…|Anime, filme ou série…|Anime, film ou série…|Anime, film o serie…|Anime, Film oder Serie…
No se pudo buscar el título.|Could not search that title.|タイトルを検索できませんでした。|Não foi possível buscar o título.|Impossible de rechercher ce titre.|Impossibile cercare il titolo.|Titel konnte nicht gesucht werden.
Red y DNS (Anti-bloqueo)|Network & DNS (Anti-block)|ネットワークとDNS（ブロック回避）|Rede e DNS (Antibloqueio)|Réseau et DNS (Anti-blocage)|Rete e DNS (Anti-blocco)|Netzwerk & DNS (Anti-Sperre)
DNS Anti-bloqueo (custom-dns)|Anti-block DNS (custom-dns)|ブロック回避DNS (custom-dns)|DNS Antibloqueio (custom-dns)|DNS Anti-blocage (custom-dns)|DNS Anti-blocco (custom-dns)|Anti-Sperre DNS (custom-dns)
Probar conexión DNS|Test DNS connection|DNS接続をテスト|Testar conexão DNS|Tester la connexion DNS|Testa connessione DNS|DNS-Verbindung testen
Resuelve IPs alternativas de Cloudflare sin VPN (evita bloqueos de operadoras y fútbol en España). Si falla, vuelve automáticamente al DNS normal del teléfono.|Resolves unblocked Cloudflare IPs without a VPN (bypasses Spain/ISP football IP blocks). Automatically falls back to your phone’s normal DNS if it ever fails.|VPNなしでブロック回避のCloudflare IPを解決します。失敗時は自動で通常のDNSに戻ります。|Resolve IPs alternativos da Cloudflare sem VPN (evita bloqueios de operadoras). Se falhar, volta automaticamente ao DNS normal.|Résout des IP Cloudflare non bloquées sans VPN. Retour automatique au DNS normal en cas d’échec.|Risolve IP Cloudflare alternativi senza VPN. In caso di errore torna automaticamente al DNS di sistema.|Löst entsperrte Cloudflare-IPs ohne VPN auf. Fällt bei Fehlern automatisch auf das System-DNS zurück.
Opcional (desactivado por defecto). Solo afecta a RE:OTAKU; nunca toca otras apps.|Optional (off by default). Only applies inside RE:OTAKU; never affects other apps.|任意設定（初期設定ではオフ）。RE:OTAKU内のみ適用され、他のアプリには影響しません。|Opcional (desativado por padrão). Aplica-se apenas ao RE:OTAKU; nunca afeta outros apps.|Optionnel (désactivé par défaut). S’applique uniquement à RE:OTAKU ; n’affecte jamais d’autres apps.|Opzionale (disattivato per impostazione predefinita). Vale solo in RE:OTAKU; non influisce mai su altre app.|Optional (standardmäßig aus). Gilt nur für RE:OTAKU; beeinflusst nie andere Apps.
Popular|Popular|人気|Popular|Populaire|Popolare|Beliebt
Audio|Audio|音声|Áudio|Audio|Audio|Audio
Auto|Auto|自動|Auto|Auto|Auto|Auto
Activo|Active|有効|Ativo|Actif|Attivo|Aktiv
Portugués|Portuguese|ポルトガル語|Português|Portugais|Portoghese|Portugiesisch
Francés|French|フランス語|Francês|Français|Francese|Französisch
Alemán|German|ドイツ語|Alemão|Allemand|Tedesco|Deutsch
Italiano|Italian|イタリア語|Italiano|Italien|Italiano|Italienisch
Hindi|Hindi|ヒンディー語|Hindi|Hindi|Hindi|Hindi
Recargar|Reload|再読み込み|Recarregar|Recharger|Ricarica|Neu laden
Tendencias de esta semana|Trending this week|今週のトレンド|Em alta esta semana|Tendances de la semaine|Di tendenza questa settimana|Trends dieser Woche
Añadir a tu biblioteca|Add to your library|ライブラリに追加|Adicionar à sua biblioteca|Ajouter à ta bibliothèque|Aggiungi alla libreria|Zur Bibliothek hinzufügen
En tu biblioteca|In your library|ライブラリに追加済み|Na sua biblioteca|Dans ta bibliothèque|Nella tua libreria|In deiner Bibliothek
Quitar de la biblioteca|Remove from library|ライブラリから削除|Remover da biblioteca|Retirer de la bibliothèque|Rimuovi dalla libreria|Aus Bibliothek entfernen
Calidad de descarga|Download quality|ダウンロード画質|Qualidade de download|Qualité de téléchargement|Qualità download|Download-Qualität
Ya tengo cuenta|I have an account|アカウントをお持ちの方|Já tenho conta|J’ai déjà un compte|Ho già un account|Ich habe ein Konto
Dale tu estilo|Make it yours|スタイルを決める|Dê o seu estilo|Votre style|Dagli il tuo stile|Dein Stil
¿Qué te gusta ver?|What do you like to watch?|どんな作品が好き？|O que você gosta de ver?|Qu’aimez-vous regarder ?|Cosa ti piace guardare?|Was schaust du gern?
Elige al menos tres géneros y afinaremos tus recomendaciones.|Pick at least three genres to tune your recommendations.|3つ以上選ぶと、おすすめが最適化されます。|Escolha pelo menos três gêneros para ajustar suas recomendações.|Choisissez au moins trois genres pour affiner vos recommandations.|Scegli almeno tre generi per affinare i consigli.|Wähle mindestens drei Genres für bessere Empfehlungen.
¿Cómo lo prefieres?|How do you prefer it?|音声の好み|Como você prefere?|Votre préférence|Come lo preferisci?|Was bevorzugst du?
Me da igual|No preference|どちらでも|Tanto faz|Peu importe|È indifferente|Egal
Terminar|Finish|完了|Concluir|Terminer|Fine|Fertig
Todo listo|All set|準備完了|Tudo pronto|Tout est prêt|Tutto pronto|Alles bereit
Tu perfil ya está creado. A disfrutar.|Your profile is ready. Enjoy.|プロフィールができました。楽しんで！|Seu perfil está pronto. Aproveite.|Votre profil est prêt. Profitez-en.|Il tuo profilo è pronto. Buon divertimento.|Dein Profil ist fertig. Viel Spaß.
Entrar|Enter|はじめる|Entrar|Entrer|Entra|Los geht’s
Editar perfil|Edit profile|プロフィールを編集|Editar perfil|Modifier le profil|Modifica profilo|Profil bearbeiten
Cancelar|Cancel|キャンセル|Cancelar|Annuler|Annulla|Abbrechen
Guardar|Save|保存|Salvar|Enregistrer|Salva|Sichern
Avatar|Avatar|アバター|Avatar|Avatar|Avatar|Avatar
Marco|Frame|フレーム|Moldura|Cadre|Cornice|Rahmen
Color|Color|カラー|Cor|Couleur|Colore|Farbe
Portada|Cover|カバー|Capa|Couverture|Copertina|Titelbild
Datos|Details|情報|Dados|Infos|Dati|Daten
Biografía|Bio|自己紹介|Bio|Bio|Bio|Bio
Tu serie favorita, una opinión…|Your favorite show, a hot take…|好きな作品やひとこと…|Sua série favorita, uma opinião…|Votre série préférée, un avis…|La tua serie preferita, un’opinione…|Lieblingsserie, eine Meinung…
Efecto del nombre|Name effect|名前エフェクト|Efeito do nome|Effet du nom|Effetto del nome|Namenseffekt
Sólido|Solid|単色|Sólido|Uni|Tinta unita|Einfarbig
Degradado|Gradient|グラデ|Degradê|Dégradé|Sfumato|Verlauf
Brillo|Shimmer|きらめき|Brilho|Éclat|Brillante|Schimmer
Resplandor|Glow|グロー|Resplendor|Lueur|Bagliore|Leuchten
Populares|Popular|人気|Populares|Populaires|Popolari|Beliebt
Por serie|By show|作品別|Por série|Par série|Per serie|Nach Serie
Originales|Originals|オリジナル|Originais|Originaux|Originali|Originale
Buscar un personaje|Search a character|キャラを検索|Buscar personagem|Chercher un personnage|Cerca un personaggio|Figur suchen
Ver más personajes|More characters|もっと見る|Mais personagens|Plus de personnages|Altri personaggi|Mehr Figuren
No hay personajes con ese nombre.|No characters with that name.|見つかりませんでした。|Nenhum personagem com esse nome.|Aucun personnage à ce nom.|Nessun personaggio con quel nome.|Keine Figur mit diesem Namen.
No se pudieron cargar los personajes.|Couldn’t load the characters.|読み込めませんでした。|Não foi possível carregar os personagens.|Chargement impossible.|Impossibile caricare i personaggi.|Figuren konnten nicht geladen werden.
Subir foto o GIF|Upload photo or GIF|写真・GIFを追加|Enviar foto ou GIF|Ajouter une photo ou un GIF|Carica foto o GIF|Foto oder GIF hochladen
Subir portada|Upload cover|カバーを追加|Enviar capa|Ajouter une couverture|Carica copertina|Titelbild hochladen
Usar mi inicial|Use my initial|イニシャルを使う|Usar minha inicial|Utiliser mon initiale|Usa la mia iniziale|Initiale verwenden
Foto lista|Photo ready|写真を設定しました|Foto pronta|Photo prête|Foto pronta|Foto bereit
Perfil guardado|Profile saved|保存しました|Perfil salvo|Profil enregistré|Profilo salvato|Profil gesichert
No se pudo usar esa imagen|That image couldn’t be used|この画像は使えません|Não foi possível usar essa imagem|Image inutilisable|Impossibile usare l’immagine|Bild nicht verwendbar
No se pudo usar ese avatar|That avatar couldn’t be used|このアバターは使えません|Não foi possível usar esse avatar|Avatar inutilisable|Impossibile usare l’avatar|Avatar nicht verwendbar
No se pudieron cargar más|Couldn’t load more|読み込めませんでした|Não foi possível carregar mais|Impossible d’en charger plus|Impossibile caricarne altri|Mehr konnte nicht geladen werden
No se pudo guardar. Inténtalo de nuevo.|Couldn’t save. Try again.|保存できませんでした。もう一度お試しください。|Não foi possível salvar. Tente de novo.|Échec de l’enregistrement. Réessayez.|Salvataggio non riuscito. Riprova.|Sichern fehlgeschlagen. Versuche es erneut.
No hay espacio para esa imagen: prueba con una más pequeña.|Not enough room for that image: try a smaller one.|容量不足です。小さい画像をお試しください。|Sem espaço para essa imagem: tente uma menor.|Image trop lourde : essayez plus petit.|Spazio insufficiente: prova un’immagine più piccola.|Kein Platz für das Bild: Nimm ein kleineres.
Ninguno|None|なし|Nenhum|Aucun|Nessuna|Keiner
Alas|Wings|翼|Asas|Ailes|Ali|Flügel
Arcoíris|Rainbow|虹|Arco-íris|Arc-en-ciel|Arcobaleno|Regenbogen
Ascua|Ember|残り火|Brasa|Braise|Brace|Glut
Corona|Crown|王冠|Coroa|Couronne|Corona|Krone
Cristal|Crystal|クリスタル|Cristal|Cristal|Cristallo|Kristall
Dragón|Dragon|ドラゴン|Dragão|Dragon|Drago|Drache
Escarcha|Frost|霜|Geada|Givre|Brina|Frost
Estrellas|Stars|星|Estrelas|Étoiles|Stelle|Sterne
Llamas|Flames|炎|Chamas|Flammes|Fiamme|Flammen
Lazo|Bow|リボン|Laço|Nœud|Fiocco|Schleife
Luna|Moon|月|Lua|Lune|Luna|Mond
Neón|Neon|ネオン|Neon|Néon|Neon|Neon
Oleaje|Waves|波|Ondas|Vagues|Onde|Wellen
Oro|Gold|ゴールド|Ouro|Or|Oro|Gold
Píxel|Pixel|ピクセル|Pixel|Pixel|Pixel|Pixel
Rayo|Lightning|稲妻|Raio|Éclair|Fulmine|Blitz
Órbita|Orbit|軌道|Órbita|Orbite|Orbita|Orbit
Todo|All|すべて|Tudo|Tout|Tutto|Alles
Próximos|Upcoming|予定|Próximos|À venir|In arrivo|Demnächst
Avisos|Notices|お知らせ|Avisos|Annonces|Avvisi|Hinweise
Próximos estrenos|Upcoming releases|配信予定|Próximas estreias|Prochaines sorties|Prossime uscite|Nächste Folgen
Ayer|Yesterday|昨日|Ontem|Hier|Ieri|Gestern
Antes|Earlier|以前|Antes|Plus tôt|Prima|Früher
Estás al día|You’re all caught up|すべて確認済み|Você está em dia|Vous êtes à jour|Sei in pari|Alles gesehen
Los episodios nuevos de tus series aparecerán aquí.|New episodes of your shows will appear here.|視聴中の作品の新着がここに表示されます。|Os novos episódios das suas séries aparecem aqui.|Les nouveaux épisodes de vos séries apparaîtront ici.|I nuovi episodi delle tue serie appariranno qui.|Neue Folgen deiner Serien erscheinen hier.
Nada programado|Nothing scheduled|予定なし|Nada programado|Rien de prévu|Niente in programma|Nichts geplant
Añade series en emisión a tu lista para ver cuándo sale el próximo episodio.|Add airing shows to your list to see when the next episode is out.|放送中の作品をリストに追加すると次回が表示されます。|Adicione séries em exibição para ver quando sai o próximo episódio.|Ajoutez des séries en cours pour voir le prochain épisode.|Aggiungi serie in corso per vedere il prossimo episodio.|Füge laufende Serien hinzu, um die nächste Folge zu sehen.
Marcar todo como leído|Mark all as read|すべて既読にする|Marcar tudo como lido|Tout marquer comme lu|Segna tutto come letto|Alle als gelesen markieren
Ajustes de notificaciones|Notification settings|通知設定|Configurar notificações|Réglages des notifications|Impostazioni notifiche|Mitteilungseinstellungen
Caras|Faces|顔|Rostos|Visages|Faccine|Gesichter
Gestos|Gestures|ジェスチャー|Gestos|Gestes|Gesti|Gesten
Corazones|Hearts|ハート|Corações|Cœurs|Cuori|Herzen
Comida|Food|食べ物|Comida|Nourriture|Cibo|Essen
Cosas|Things|もの|Coisas|Objets|Oggetti|Dinge
Recientes|Recent|最近|Recentes|Récents|Recenti|Zuletzt
Borrar|Delete|削除|Apagar|Effacer|Elimina|Löschen
Escribe un mensaje…|Write a message…|メッセージを入力…|Escreva uma mensagem…|Écrire un message…|Scrivi un messaggio…|Nachricht schreiben…
Inicia sesión para escribir|Sign in to write|ログインして書き込む|Entre para escrever|Connectez-vous pour écrire|Accedi per scrivere|Zum Schreiben anmelden
Sala general|Main room|メインルーム|Sala geral|Salon général|Stanza generale|Hauptraum
en línea|online|オンライン|online|en ligne|online|online
Tendencias|Trending|トレンド|Em alta|Tendances|Di tendenza|Im Trend
Mejor valorados|Top rated|高評価|Mais bem avaliados|Mieux notés|Più votati|Bestbewertet
Mejor valoradas|Top rated|高評価|Mais bem avaliadas|Mieux notées|Più votate|Bestbewertet
Recién añadido|Recently added|新着|Recém-adicionado|Ajouts récents|Aggiunti di recente|Neu hinzugefügt
Más episodios|Most episodes|話数が多い順|Mais episódios|Plus d’épisodes|Più episodi|Meiste Folgen
Título A–Z|Title A–Z|タイトル順|Título A–Z|Titre A–Z|Titolo A–Z|Titel A–Z
Filtros|Filters|フィルター|Filtros|Filtres|Filtri|Filter
Ver resultados|Show results|結果を見る|Ver resultados|Voir les résultats|Vedi risultati|Ergebnisse
Restablecer|Reset|リセット|Redefinir|Réinitialiser|Ripristina|Zurücksetzen
Formato|Format|形式|Formato|Format|Formato|Format
Temporada|Season|シーズン|Temporada|Saison|Stagione|Staffel
Estado|Status|状態|Status|Statut|Stato|Status
Año|Year|年|Ano|Année|Anno|Jahr
Género|Genre|ジャンル|Gênero|Genre|Genere|Genre
Duración|Length|長さ|Duração|Durée|Durata|Länge
Ordenar|Sort|並べ替え|Ordenar|Trier|Ordina|Sortieren
Primavera|Spring|春|Primavera|Printemps|Primavera|Frühling
Verano|Summer|夏|Verão|Été|Estate|Sommer
Otoño|Fall|秋|Outono|Automne|Autunno|Herbst
Invierno|Winter|冬|Inverno|Hiver|Inverno|Winter
Serie|Series|シリーズ|Série|Série|Serie|Serie
Series|Series|シリーズ|Séries|Séries|Serie|Serien
Película|Movie|映画|Filme|Film|Film|Film
Especial|Special|特別編|Especial|Spécial|Speciale|Special
Especiales|Specials|特別編|Especiais|Spéciaux|Speciali|Specials
Cortas|Short|短編|Curtas|Courtes|Brevi|Kurz
En emisión|Airing|放送中|Em exibição|En cours|In corso|Läuft
Finalizadas|Finished|完結|Finalizadas|Terminées|Concluse|Beendet
Próximamente|Coming soon|近日公開|Em breve|Bientôt|Prossimamente|Demnächst
Esta temporada|This season|今期|Esta temporada|Cette saison|Questa stagione|Diese Saison
Joyas ocultas|Hidden gems|隠れた名作|Joias escondidas|Pépites|Gemme nascoste|Geheimtipps
Clásicos|Classics|名作|Clássicos|Classiques|Classici|Klassiker
Colecciones|Collections|コレクション|Coleções|Collections|Raccolte|Sammlungen
Más colecciones|More collections|もっとコレクション|Mais coleções|Plus de collections|Altre raccolte|Mehr Sammlungen
Destacados|Featured|注目|Destaques|À la une|In evidenza|Highlights
Has llegado al final|You’ve reached the end|これで全部です|Você chegou ao fim|Vous êtes arrivé au bout|Sei arrivato alla fine|Ende erreicht
Nada con estos filtros. Quita alguno y vuelve a probar.|Nothing with these filters. Remove one and try again.|該当なし。条件を減らしてください。|Nada com esses filtros. Remova algum e tente de novo.|Rien avec ces filtres. Retirez-en un.|Nessun risultato. Rimuovi un filtro.|Nichts gefunden. Entferne einen Filter.
Elegido para ti|Picked for you|あなたへのおすすめ|Escolhido para você|Choisi pour vous|Scelto per te|Für dich ausgewählt
Elegido para Invitado|Picked for you|あなたへのおすすめ|Escolhido para você|Choisi pour vous|Scelto per te|Für dich ausgewählt
Explorar anime|Browse anime|アニメを探す|Explorar anime|Explorer les animes|Esplora anime|Anime entdecken
Más|More|もっと|Mais|Plus|Altro|Mehr
Menos|Less|閉じる|Menos|Moins|Meno|Weniger
Más opciones|More options|その他|Mais opções|Plus d’options|Altre opzioni|Mehr Optionen
Tu cuenta|Your account|アカウント|Sua conta|Votre compte|Il tuo account|Dein Konto
Abrir en AniList|Open in AniList|AniListで開く|Abrir no AniList|Ouvrir dans AniList|Apri in AniList|In AniList öffnen
Abrir en MyAnimeList|Open in MyAnimeList|MyAnimeListで開く|Abrir no MyAnimeList|Ouvrir dans MyAnimeList|Apri in MyAnimeList|In MyAnimeList öffnen
Personaje|Character|キャラクター|Personagem|Personnage|Personaggio|Figur
Actor de voz|Voice actor|声優|Dublador|Comédien de doublage|Doppiatore|Synchronsprecher
Voz japonesa|Japanese voice|日本語版声優|Voz japonesa|Voix japonaise|Voce giapponese|Japanische Stimme
Aparece en|Appears in|出演作品|Aparece em|Apparaît dans|Appare in|Erscheint in
Principal|Main|メイン|Principal|Principal|Principale|Hauptrolle
Secundario|Supporting|サブ|Secundário|Secondaire|Secondario|Nebenrolle
De fondo|Background|背景|Figurante|Figurant|Sfondo|Hintergrund
Masculino|Male|男性|Masculino|Homme|Maschile|Männlich
Femenino|Female|女性|Feminino|Femme|Femminile|Weiblich
Cumpleaños|Birthday|誕生日|Aniversário|Anniversaire|Compleanno|Geburtstag
Edad|Age|年齢|Idade|Âge|Età|Alter
Sangre|Blood type|血液型|Tipo sanguíneo|Groupe sanguin|Gruppo sanguigno|Blutgruppe
Origen|From|出身|Origem|Origine|Origine|Herkunft
En activo desde|Active since|活動開始|Ativo desde|Actif depuis|Attivo dal|Aktiv seit
Puntuación|Score|スコア|Pontuação|Note|Punteggio|Wertung
Popularidad|Popularity|人気度|Popularidade|Popularité|Popolarità|Beliebtheit
Ranking|Ranking|ランキング|Ranking|Classement|Classifica|Rang
Miembros|Members|メンバー|Membros|Membres|Membri|Mitglieder
Favoritos|Favorites|お気に入り|Favoritos|Favoris|Preferiti|Favoriten
Usuarios|Users|ユーザー|Usuários|Utilisateurs|Utenti|Nutzer
Votos|Votes|投票|Votos|Votes|Voti|Stimmen
Estudio|Studio|スタジオ|Estúdio|Studio|Studio|Studio
Emisión|Aired|放送|Exibição|Diffusion|Trasmissione|Ausstrahlung
Cómo la sigue la gente|How people follow it|みんなの視聴状況|Como as pessoas acompanham|Suivi par la communauté|Come la seguono|So wird sie verfolgt
No se ha podido cargar.|Couldn’t load.|読み込めませんでした。|Não foi possível carregar.|Chargement impossible.|Impossibile caricare.|Konnte nicht geladen werden.
MyAnimeList no responde ahora mismo, así que faltan el ranking y los miembros.|MyAnimeList isn’t responding, so ranking and members are missing.|MyAnimeListが応答しないため一部の情報がありません。|O MyAnimeList não responde agora; faltam ranking e membros.|MyAnimeList ne répond pas : classement et membres indisponibles.|MyAnimeList non risponde: mancano classifica e membri.|MyAnimeList antwortet nicht; Rang und Mitglieder fehlen.
Viendo|Watching|視聴中|Assistindo|En cours|Sto guardando|Schaue ich
Pendiente|Planned|視聴予定|Pendente|À voir|Da vedere|Geplant
En pausa|Paused|中断|Em pausa|En pause|In pausa|Pausiert
Completada|Completed|視聴済み|Completa|Terminée|Completata|Abgeschlossen
Abandonada|Dropped|視聴中止|Abandonada|Abandonnée|Abbandonata|Abgebrochen
Favorita|Favorite|お気に入り|Favorita|Favori|Preferita|Favorit
Favoritas|Favorites|お気に入り|Favoritas|Favoris|Preferite|Favoriten
Historial|History|履歴|Histórico|Historique|Cronologia|Verlauf
Todos|All|すべて|Todos|Tous|Tutti|Alle
Todas|All|すべて|Todas|Toutes|Tutte|Alle
En mi lista|On my list|マイリスト|Na minha lista|Dans ma liste|Nella mia lista|Auf meiner Liste
Buscar en mi biblioteca|Search my library|ライブラリを検索|Buscar na biblioteca|Chercher dans ma bibliothèque|Cerca nella libreria|In Mediathek suchen
Seleccionar varias|Select several|複数選択|Selecionar várias|Sélection multiple|Seleziona più|Mehrere auswählen
Selección|Selection|選択|Seleção|Sélection|Selezione|Auswahl
Exportar lista|Export list|リストを書き出す|Exportar lista|Exporter la liste|Esporta lista|Liste exportieren
Importar lista|Import list|リストを読み込む|Importar lista|Importer une liste|Importa lista|Liste importieren
Borrar historial|Clear history|履歴を消去|Limpar histórico|Effacer l’historique|Cancella cronologia|Verlauf löschen
Historial borrado|History cleared|履歴を消去しました|Histórico apagado|Historique effacé|Cronologia cancellata|Verlauf gelöscht
Estado actualizado|Status updated|更新しました|Status atualizado|Statut mis à jour|Stato aggiornato|Status aktualisiert
Añadidas a favoritas|Added to favorites|お気に入りに追加しました|Adicionadas aos favoritos|Ajoutés aux favoris|Aggiunte ai preferiti|Zu Favoriten hinzugefügt
Añadir a favoritas|Add to favorites|お気に入りに追加|Adicionar aos favoritos|Ajouter aux favoris|Aggiungi ai preferiti|Zu Favoriten
Tu lista está vacía|Your list is empty|リストは空です|Sua lista está vazia|Votre liste est vide|La tua lista è vuota|Deine Liste ist leer
Tu historial está vacío|Your history is empty|履歴はありません|Seu histórico está vazio|Votre historique est vide|La cronologia è vuota|Dein Verlauf ist leer
Aún no tienes favoritas|No favorites yet|お気に入りはまだありません|Ainda não há favoritas|Aucun favori|Nessun preferito|Noch keine Favoriten
Toca + en cualquier portada para guardarla.|Tap + on any poster to save it.|ポスターの＋で保存できます。|Toque em + em qualquer capa para salvar.|Touchez + sur une affiche pour l’ajouter.|Tocca + su una locandina per salvarla.|Tippe auf + bei einem Poster.
Los episodios que empieces aparecen aquí.|Episodes you start appear here.|視聴した話数がここに表示されます。|Os episódios que você começar aparecem aqui.|Les épisodes commencés apparaissent ici.|Gli episodi iniziati appaiono qui.|Begonnene Folgen erscheinen hier.
Nada coincide con tu búsqueda.|Nothing matches your search.|一致する結果がありません。|Nada corresponde à busca.|Aucun résultat.|Nessun risultato.|Keine Treffer.
Sin resultados|No results|結果なし|Sem resultados|Aucun résultat|Nessun risultato|Keine Ergebnisse
Se borrará todo lo que has visto y «Seguir viendo» quedará vacío. No se puede deshacer.|Everything you’ve watched will be erased and Continue Watching emptied. This can’t be undone.|視聴履歴と「続きを見る」が消えます。元に戻せません。|Tudo o que você viu será apagado e Continuar assistindo ficará vazio. Não dá para desfazer.|Tout votre historique et Reprendre seront effacés. Irréversible.|Tutta la cronologia e Continua a guardare verranno cancellati. Irreversibile.|Verlauf und Weiterschauen werden gelöscht. Nicht widerrufbar.
Descargas|Downloads|ダウンロード|Downloads|Téléchargements|Download|Downloads
La app|The app|アプリ|O app|L’app|L’app|Die App
Apariencia|Appearance|外観|Aparência|Apparence|Aspetto|Darstellung
General|General|一般|Geral|Général|Generali|Allgemein
Contenido|Content|コンテンツ|Conteúdo|Contenu|Contenuti|Inhalte
Página de inicio|Home screen|ホーム画面|Página inicial|Page d’accueil|Pagina iniziale|Startseite
Preferencias|Preferences|好み|Preferências|Préférences|Preferenze|Vorlieben
Privacidad y spoilers|Privacy and spoilers|プライバシーとネタバレ|Privacidade e spoilers|Confidentialité et spoilers|Privacy e spoiler|Datenschutz und Spoiler
Tus datos|Your data|データ|Seus dados|Vos données|I tuoi dati|Deine Daten
Almacenamiento|Storage|ストレージ|Armazenamento|Stockage|Archiviazione|Speicher
Importar, exportar y borrar|Import, export and delete|読み込み・書き出し・削除|Importar, exportar e apagar|Importer, exporter, supprimer|Importa, esporta ed elimina|Import, Export und Löschen
Ayuda|Help|ヘルプ|Ajuda|Aide|Aiuto|Hilfe
La app y los subtítulos usan este idioma.|The app and its subtitles use this language.|アプリと字幕はこの言語になります。|O app e as legendas usam este idioma.|L’app et les sous-titres utilisent cette langue.|L’app e i sottotitoli usano questa lingua.|App und Untertitel verwenden diese Sprache.
Actualización disponible|Update available|アップデートがあります|Atualização disponível|Mise à jour disponible|Aggiornamento disponibile|Update verfügbar
La versión oficial ya está disponible|Official release is now available|正式版が公開されました|A versão oficial já está disponível|La version officielle est disponible|La versione ufficiale è disponibile|Die offizielle Version ist da
Descargar desde el navegador|Download in browser|ブラウザでダウンロード|Baixar no navegador|Télécharger dans le navigateur|Scarica nel browser|Im Browser herunterladen
Descargar e instalar|Download and install|ダウンロードしてインストール|Baixar e instalar|Télécharger et installer|Scarica e installa|Herunterladen und installieren
Permite instalar apps desde RE:OTAKU y vuelve a tocar Descargar.|Allow installing apps from RE:OTAKU, then tap Download again.|RE:OTAKUからのインストールを許可して、もう一度押してください。|Permita instalar apps do RE:OTAKU e toque em Baixar de novo.|Autorisez l’installation depuis RE:OTAKU, puis réessayez.|Consenti l’installazione da RE:OTAKU e riprova.|Installation von RE:OTAKU erlauben und erneut tippen.
Descargando…|Downloading…|ダウンロード中…|Baixando…|Téléchargement…|Download in corso…|Wird geladen…
Android te pedirá confirmar la instalación.|Android will ask you to confirm the installation.|Androidがインストールの確認を求めます。|O Android pedirá para confirmar a instalação.|Android vous demandera de confirmer.|Android ti chiederà di confermare.|Android fragt nach einer Bestätigung.
Instalación cancelada.|Installation cancelled.|キャンセルしました。|Instalação cancelada.|Installation annulée.|Installazione annullata.|Installation abgebrochen.
No se pudo actualizar. Inténtalo más tarde.|Couldn’t update. Try again later.|更新できませんでした。|Não foi possível atualizar.|Mise à jour impossible.|Aggiornamento non riuscito.|Update fehlgeschlagen.
Series nuevas|New shows|新しい番組|Novos programas|Nouveaux spectacles|Nuovi spettacoli|Neue Shows
De tu lista|From your list|あなたのリストから|Da sua lista|De votre liste|Dalla tua lista|Aus Ihrer Liste
Buscar episodios|Search episodes|エピソードを検索する|Pesquisar episódios|Rechercher des épisodes|Cerca episodi|Episoden suchen
Relacionados|Related|関連|Relacionado|Connexes|Relativo|Verwandte
Parecidos|Similar|同様の|Semelhante|Similaire|Simile|Ähnlich
Disponible|Available|利用可能|Disponível|Disponible|Disponibile|Verfügbar
Ya disponible|Out now|今すぐアウト|Fora agora|Disponible maintenant|Fuori adesso|Jetzt erhältlich
Doblado|Dubbed|吹き替え|Dublado|Doublé|Soprannominato|Synchronisiert
Mié|Wed|水|Quarta|mer|Mercoledì|Mi
Sáb|Sat|土|Sábado|Samedi|Sab|Sa
Busca anime por título o nombre alternativo.|Search anime by title or alternative name.|タイトルまたは別名でアニメを検索します。|Pesquise anime por título ou nome alternativo.|Recherchez un anime par titre ou par nom alternatif.|Cerca anime per titolo o nome alternativo.|Suchen Sie Anime nach Titel oder alternativem Namen.
Prueba con Frieren, One Piece o Ataque a los Titanes|Try Frieren, One Piece or Attack on Titan|フリーレン、ワンピース、進撃の巨人を試してみましょう|Experimente Frieren, One Piece ou Attack on Titan|Essayez Frieren, One Piece ou Attack on Titan|Prova Frieren, One Piece o Attack on Titan|Probieren Sie Frieren, One Piece oder Attack on Titan
Lo que has visto en RE:OTAKU.|What you’ve watched on RE:OTAKU.|RE:OTAKUで見たもの。|O que você assistiu em RE:OTAKU.|Ce que vous avez regardé sur RE:OTAKU.|Cosa hai guardato su RE:OTAKU.|Was Sie auf RE:OTAKU gesehen haben.
vistas en total|watched in total|合計で見た|assisti no total|regardé au total|guardato in totale|insgesamt gesehen
episodios vistos|episodes watched|視聴したエピソード|episódios assistidos|épisodes regardés|episodi guardati|Episoden gesehen
series en tu lista|shows in your list|リストに表示されます|aparece na sua lista|apparaît dans votre liste|viene visualizzato nell'elenco|wird in Ihrer Liste angezeigt
últimos 30 días|last 30 days|過去 30 日間|últimos 30 dias|30 derniers jours|ultimi 30 giorni|letzten 30 Tage
Últimos 30 días|Last 30 days|過去 30 日間|Últimos 30 dias|30 derniers jours|Ultimi 30 giorni|Letzte 30 Tage
horas por día|hours per day|1日あたりの時間数|horas por dia|heures par jour|ore al giorno|Stunden pro Tag
Tus géneros|Your genres|あなたのジャンル|Seus gêneros|Vos genres|I tuoi generi|Deine Genres
según tu lista|based on your list|あなたのリストに基づいて|com base na sua lista|en fonction de votre liste|in base alla tua lista|basierend auf Ihrer Liste
Guarda episodios para verlos sin conexión.|Save episodes to watch offline.|エピソードを保存してオフラインで視聴します。|Salve episódios para assistir offline.|Enregistrez des épisodes pour les regarder hors ligne.|Salva gli episodi da guardare offline.|Speichern Sie Episoden, um sie offline anzusehen.
Todavía no hay nada descargado|Nothing downloaded yet|まだ何もダウンロードされていません|Nada baixado ainda|Rien de téléchargé pour l'instant|Non è stato ancora scaricato nulla|Noch nichts heruntergeladen
Abre un episodio y pulsa|Open an episode and tap|エピソードを開いて をタップします|Abra um episódio e toque em|Ouvrez un épisode et appuyez sur|Apri un episodio e tocca|Öffnen Sie eine Episode und tippen Sie auf
. Los archivos se quedan en este dispositivo.|. Files stay on this device.|。ファイルはこのデバイス上に残ります。|. Os arquivos permanecem neste dispositivo.|. Les fichiers restent sur cet appareil.|. I file rimangono su questo dispositivo.|. Dateien bleiben auf diesem Gerät.
Buscar algo que ver|Find something to watch|見たいものを見つける|Encontre algo para assistir|Trouver quelque chose à regarder|Trova qualcosa da guardare|Finden Sie etwas zum Anschauen
Ayuda y preguntas frecuentes|Help and FAQ|ヘルプとよくある質問|Ajuda e perguntas frequentes|Aide et FAQ|Aiuto e domande frequenti|Hilfe und FAQ
¿Por qué no carga un episodio?|Why won’t an episode load?|エピソードが読み込まれないのはなぜですか?|Por que um episódio não carrega?|Pourquoi un épisode ne se charge-t-il pas ?|Perché un episodio non viene caricato?|Warum wird eine Episode nicht geladen?
¿Por qué el tráiler empieza en silencio?|Why does the trailer start muted?|トレーラーがミュートで始まるのはなぜですか?|Por que o trailer começa mudo?|Pourquoi la bande-annonce démarre-t-elle en sourdine ?|Perché il trailer inizia in modalità silenziosa?|Warum startet der Trailer stumm?
Pulsa el icono de sonido para activarlo.|Tap the sound icon to turn it on.|サウンドアイコンをタップしてオンにします。|Toque no ícone de som para ligá-lo.|Appuyez sur l'icône du son pour l'activer.|Tocca l'icona del suono per attivarlo.|Tippen Sie auf das Tonsymbol, um es einzuschalten.
¿Cómo sincronizo mi biblioteca?|How do I sync my library?|ライブラリを同期するにはどうすればよいですか?|Como faço para sincronizar minha biblioteca?|Comment synchroniser ma bibliothèque ?|Come sincronizzo la mia libreria?|Wie synchronisiere ich meine Bibliothek?
Atajos de teclado|Keyboard shortcuts|キーボードショートカット|Atalhos de teclado|Raccourcis clavier|Scorciatoie da tastiera|Tastaturkürzel
para buscar.|to search.|検索します。|para pesquisar.|à rechercher.|cercare.|suchen.
para cerrar menús y ventanas.|to close menus and windows.|メニューとウィンドウを閉じます。|para fechar menus e janelas.|pour fermer les menus et les fenêtres.|per chiudere menu e finestre.|um Menüs und Fenster zu schließen.
RE:OTAKU reúne series, películas, estrenos y listas de anime en español.|RE:OTAKU brings together anime series, movies, new releases and lists.|RE:OTAKU はアニメシリーズ、映画、新作、リストをまとめています。|RE:OTAKU reúne séries de anime, filmes, lançamentos e listas.|RE:OTAKU rassemble des séries animées, des films, des nouveautés et des listes.|RE:OTAKU riunisce serie anime, film, nuove uscite ed elenchi.|RE:OTAKU vereint Anime-Serien, Filme, Neuerscheinungen und Listen.
El catálogo de episodios y el reproductor integrado proceden de|The episode catalogue and embedded player come from|エピソード カタログと埋め込みプレーヤーは次の場所から取得されます。|O catálogo de episódios e o player incorporado vêm de|Le catalogue d'épisodes et le lecteur intégré proviennent de|Il catalogo degli episodi e il player incorporato provengono da|Der Episodenkatalog und der eingebettete Player stammen von
Mira un episodio a la vez que tus amigos.|Watch an episode together with friends.|友達と一緒にエピソードを視聴します。|Assista a um episódio junto com amigos.|Regardez un épisode avec des amis.|Guarda un episodio insieme agli amici.|Schauen Sie sich gemeinsam mit Freunden eine Folge an.
Crea una sala y comparte el código|Create a room and share the code|ルームを作成してコードを共有する|Crie uma sala e compartilhe o código|Créez une salle et partagez le code|Crea una stanza e condividi il codice|Erstellen Sie einen Raum und teilen Sie den Code
Play, pausa y saltos para todos a la vez|Play, pause and skip for everyone at once|全員が同時に再生、一時停止、スキップできます|Reproduzir, pausar e pular para todos de uma vez|Jouez, mettez en pause et sautez pour tout le monde en même temps|Riproduci, metti in pausa e salta per tutti contemporaneamente|Spielen, pausieren und überspringen Sie für alle gleichzeitig
Chat mientras veis el episodio|Chat while you watch|見ながらチャットしましょう|Converse enquanto assiste|Discutez pendant que vous regardez|Chatta mentre guardi|Chatten Sie, während Sie zuschauen
Buscar un idioma…|Search a language…|言語を検索…|Pesquise um idioma…|Rechercher une langue…|Cerca una lingua...|Eine Sprache suchen…
Los episodios empiezan en esta calidad y bajan solos si la conexión no da para más.|Episodes start at this quality and drop on their own if your connection can’t keep up.|エピソードはこの品質で開始され、接続が追いつかない場合は自動的に落ちます。|Os episódios começam com essa qualidade e desaparecem sozinhos se sua conexão não conseguir acompanhar.|Les épisodes commencent avec cette qualité et s’arrêtent d’eux-mêmes si votre connexion ne peut pas suivre.|Gli episodi iniziano con questa qualità e si interrompono da soli se la tua connessione non riesce a tenere il passo.|Episoden beginnen in dieser Qualität und brechen von selbst ab, wenn Ihre Verbindung nicht mithalten kann.
Banner y etiquetas|Banner and labels|バナーとラベル|Banner e rótulos|Bannière et étiquettes|Banner ed etichette|Banner und Etiketten
Cambia la letra de toda la web. Se guarda en este dispositivo y en tu cuenta.|Changes the font everywhere. Saved on this device and in your account.|どこでもフォントを変更します。このデバイスとアカウントに保存されます。|Muda a fonte em todos os lugares. Salvo neste dispositivo e na sua conta.|Change la police partout. Enregistré sur cet appareil et dans votre compte.|Cambia il carattere ovunque. Salvato su questo dispositivo e nel tuo account.|Ändert die Schriftart überall. Auf diesem Gerät und in Ihrem Konto gespeichert.
Se aplica a los botones, los detalles y los controles del reproductor.|Applies to buttons, details and player controls.|ボタン、詳細、プレーヤーのコントロールに適用されます。|Aplica-se a botões, detalhes e controles do player.|S'applique aux boutons, aux détails et aux commandes du lecteur.|Si applica a pulsanti, dettagli e controlli del lettore.|Gilt für Schaltflächen, Details und Player-Steuerelemente.
Quita el cristal esmerilado del encabezado, la barra inferior y los paneles.|Removes the frosted glass from the header, bottom bar and panels.|ヘッダー、ボトムバー、パネルの曇りガラスを取り除きます。|Remove o vidro fosco do cabeçalho, da barra inferior e dos painéis.|Enlève le verre dépoli du linteau, de la barre inférieure et des panneaux.|Rimuove il vetro smerigliato dalla testata, dalla barra inferiore e dai pannelli.|Entfernt das Milchglas von der Kopfleiste, der unteren Leiste und den Paneelen.
La pestaña que se abre al entrar. Un enlace a otra página sigue abriendo esa página.|The tab that opens first. A link to another page still opens that page.|最初に開くタブ。別のページへのリンクでは、引き続きそのページが開きます。|A guia que abre primeiro. Um link para outra página ainda abre essa página.|L'onglet qui s'ouvre en premier. Un lien vers une autre page ouvre toujours cette page.|La scheda che si apre per prima. Un collegamento a un'altra pagina apre comunque quella pagina.|Die Registerkarte, die zuerst geöffnet wird. Ein Link zu einer anderen Seite öffnet diese Seite weiterhin.
Las horas se muestran como 21:30 en lugar de 9:30 p. m.|Times show as 21:30 instead of 9:30 PM.|時間は午後 9 時 30 分ではなく 21 時 30 分と表示されます。|Os horários são 21h30 em vez de 21h30.|Les horaires s'affichent à 21h30 au lieu de 21h30.|Gli orari vengono visualizzati alle 21:30 anziché alle 21:30.|Die Zeiten werden als 21:30 Uhr statt 21:30 Uhr angezeigt.
Muestra un aviso cuando añadimos novedades.|Shows a notice when we add something new.|新しいものを追加するときに通知を表示します。|Mostra um aviso quando adicionamos algo novo.|Affiche un avis lorsque nous ajoutons quelque chose de nouveau.|Mostra un avviso quando aggiungiamo qualcosa di nuovo.|Zeigt einen Hinweis an, wenn wir etwas Neues hinzufügen.
RE:OTAKU borra la caché antigua por su cuenta cuando pasa de 150 MB.|RE:OTAKU clears old cache by itself above 150 MB.|RE:OTAKU は 150 MB を超えると古いキャッシュを自動的にクリアします。|RE:OTAKU limpa sozinho o cache antigo acima de 150 MB.|RE:OTAKU efface automatiquement l'ancien cache au-dessus de 150 Mo.|RE:OTAKU cancella da solo la vecchia cache superiore a 150 MB.|RE:OTAKU löscht den alten Cache über 150 MB selbständig.
Restablecer estas opciones nuevas|Reset these new options|Reset these new options|Redefinir essas novas opções|Réinitialiser ces nouvelles options|Reimposta queste nuove opzioni|Setzen Sie diese neuen Optionen zurück
Episodios empezados después de medianoche|Episodes started after midnight|エピソードは真夜中過ぎに始まりました|Os episódios começaram depois da meia-noite|Les épisodes ont commencé après minuit|Gli episodi sono iniziati dopo mezzanotte|Die Episoden begannen nach Mitternacht
Continuar con Google|Continue with Google|Google を続ける|Continuar com o Google|Continuer avec Google|Continua con Google|Weiter mit Google
Continuar con Discord|Continue with Discord|Continue with Discord|Continuar com discórdia|Continuer avec Discord|Continua con Discordia|Weiter mit Discord
Continuar con tu correo|Continue with your email|Continue with your email|Continue com seu e-mail|Continuez avec votre email|Continua con la tua email|Fahren Sie mit Ihrer E-Mail fort
¿Eres nuevo?|New here?|New here?|Novo aqui?|Nouveau ici ?|Nuovo qui?|Neu hier?
Crea una cuenta|Create an account|アカウントを作成する|Crie uma conta|Créer un compte|Crea un account|Erstellen Sie ein Konto
Al continuar aceptas las|By continuing you accept the|続行すると、|Ao continuar você aceita o|En poursuivant, vous acceptez le|Continuando accetti l'|Indem Sie fortfahren, akzeptieren Sie die
y la|and the|そして|e o|et le|e il|und die
Contraseña|Password|パスワード|Senha|Mot de passe|Parola d'ordine|Passwort
Capítulos|Chapters|章|Capítulos|Chapitres|Capitoli|Kapitel
Ver más tarde|Watch later|後で見る|Assistir mais tarde|A regarder plus tard|Guarda più tardi|Später ansehen
Sobre la serie|About the show|番組について|Sobre o espetáculo|À propos du spectacle|A proposito dello spettacolo|Über die Show
Información|Information|情報|Informação|Informations|Informazioni|Informationen
Orden de la serie|Watch order|見る順番|Assistir ordem|Regarder la commande|Guarda l'ordine|Reihenfolge ansehen
Estás aquí|You are here|あなたはここにいます|Você está aqui|Vous êtes ici|Tu sei qui|Sie sind hier
Specials, OVA y películas|Specials, OVAs and movies|スペシャル、OVA、映画|Especiais, OVAs e filmes|Spéciaux, OVA et films|Speciali, OVA e film|Specials, OVAs und Filme
Sé la primera persona en comentar.|Be the first to comment.|最初にコメントしてください。|Seja o primeiro a comentar.|Soyez le premier à commenter.|Sii il primo a commentare.|Seien Sie der Erste, der einen Kommentar abgibt.
A continuación|Up next|次へ|A seguir|À suivre|Il prossimo|Als nächstes
La destrucción se avecina al final de la Guerra de Sangre de los Mil Años entre los Segadores de Almas y los Quincy. Tras la muerte del Rey de las Almas, los Tres Mundos empiezan a desmoronarse y los combates se extienden por todo el Wahr Welt.|Destruction looms as the Thousand-Year Blood War between Soul Reapers and Quincies nears its end. With the Soul King dead, the Three Worlds begin to crumble and battles spread across the Wahr Welt.|サングレ・デ・ロス・ミル・アニョスの決勝戦で、セガドールス・デ・アルマスとロス・クインシーを破壊する。レイ・デ・ラス・アルマスの任務は、世界の戦場での死と戦いの延長です。|A destruição chegou ao final da Guerra de Sangue dos Mil Anos entre os Segadores de Almas e os Quincy. Depois da morte do Rei das Almas, os Tres Mundos empiezan a desmoronarse e os combates se estendem por todo o Wahr Welt.|La destruction se déroulera avec la finale de la Guerre de Sang des Mil Ans entre les Segadores d'Almas et les Quincy. Depuis la mort du Rey de las Almas, les Trois Mondes empiezan a desmoronarse et les combats se prolongent pour tout le Wahr Welt.|La distruzione si avvicina alla fine della Guerra del Sangre de los Mil Años tra i Segadores de Almas e los Quincy. Tras la morte del Rey de las Almas, los Tres Mundos empiezan a desmoronarse y los combates se extienden por todo el Wahr Welt.|Die Zerstörung endete mit dem letzten Kampf des Sangre de los Mil Años zwischen den Segadores de Almas und Los Quincy. Durch die Muerte des Rey de las Almas empörten sich die Tres Mundos zur Desmoronarisierung und kämpften, um sich für alle Wahr-Welt zu erweitern.
Escolar|School|学園|Escolar|École|Scuola|Schule
estrenos hoy|premieres today|本日の新着|estreias hoje|sorties aujourd’hui|uscite oggi|Premieren heute
Calidad|Quality|画質|Qualidade|Qualité|Qualità|Qualität
Velocidad|Speed|速度|Velocidade|Vitesse|Velocità|Geschwindigkeit
Activados|On|オン|Ativadas|Activés|Attivi|Ein
Desactivados|Off|オフ|Desativadas|Désactivés|Disattivi|Aus
Desactivado|Off|オフ|Desativado|Désactivé|Disattivato|Aus
Activado|On|オン|Ativado|Activé|Attivo|An
Buscar anime, películas y series|Search anime, movies & TV|アニメ・映画・ドラマを検索|Buscar anime, filmes e séries|Rechercher anime, films et séries|Cerca anime, film e serie|Anime, Filme & Serien suchen
Estilo de subtítulos|Subtitle style|字幕スタイル|Estilo das legendas|Style des sous-titres|Stile sottotitoli|Untertitelstil
Amplificar volumen|Boost volume|音量ブースト|Amplificar volume|Amplifier le volume|Amplifica volume|Lautstärke verstärken
Temporizador|Sleep timer|スリープタイマー|Temporizador|Minuterie|Timer|Sleep-Timer
Recargar imagen|Reload picture|映像を再読み込み|Recarregar imagem|Recharger l’image|Ricarica immagine|Bild neu laden
Sincronización|Sync|同期|Sincronização|Synchronisation|Sincronizzazione|Synchronisation
Así se verán los subtítulos|This is how subtitles will look|字幕の見え方|Assim ficarão as legendas|Aperçu des sous-titres|Anteprima sottotitoli|So sehen Untertitel aus
Estilo|Style|スタイル|Estilo|Style|Stile|Stil
Caja|Box|ボックス|Caixa|Boîte|Riquadro|Kasten
Cian|Cyan|シアン|Ciano|Cyan|Ciano|Cyan
Verde|Green|緑|Verde|Vert|Verde|Grün
Útil cuando el episodio viene con el audio bajo. Puede distorsionar en escenas muy fuertes.|Useful when an episode is too quiet. Loud scenes may distort.|音が小さいときに便利です。|Útil quando o áudio está baixo.|Utile quand le son est faible.|Utile quando l’audio è basso.|Hilfreich bei leisem Ton.
Créditos|Credits|クレジット|Créditos|Générique|Titoli|Abspann
Saltar intro|Skip intro|イントロをスキップ|Pular abertura|Passer l’intro|Salta intro|Intro überspringen
Con subtítulos|With subtitles|字幕あり|Com legendas|Avec sous-titres|Con sottotitoli|Mit Untertiteln
Doblaje, subtítulos opcionales|Dub, subtitles optional|吹替・字幕は任意|Dublagem, legendas opcionais|Doublage, sous-titres en option|Doppiaggio, sottotitoli facoltativi|Synchro, Untertitel optional
Este episodio no tiene doblaje|This episode has no dub|吹替はありません|Este episódio não tem dublagem|Pas de doublage|Nessun doppiaggio|Keine Synchro
Idioma del doblaje|Dub language|吹替の言語|Idioma da dublagem|Langue du doublage|Lingua del doppiaggio|Synchronsprache
Ocultar relleno|Hide filler|フィラーを隠す|Ocultar filler|Masquer les fillers|Nascondi filler|Filler ausblenden
¿Seguir viendo?|Continue watching?|続きから見ますか？|Continuar assistindo?|Reprendre ?|Continuare?|Weiterschauen?
Empezar desde el principio|Start from the beginning|最初から見る|Começar do início|Reprendre du début|Dall’inizio|Von vorn beginnen
Semana|Week|週|Semana|Semaine|Settimana|Woche
Lun|Mon|月|Seg|Lun|Lun|Mo
Mar|Tue|火|Ter|Mar|Mar|Di
Jue|Thu|木|Qui|Jeu|Gio|Do
Vie|Fri|金|Sex|Ven|Ven|Fr
Dom|Sun|日|Dom|Dim|Dom|So
Actualizando RE:OTAKU…|Updating RE:OTAKU…|RE:OTAKUを更新中…|Atualizando o RE:OTAKU…|Mise à jour de RE:OTAKU…|Aggiornamento di RE:OTAKU…|RE:OTAKU wird aktualisiert…
Descargar|Download|ダウンロード|Baixar|Télécharger|Scarica|Herunterladen
Desde|Since|利用開始|Desde|Depuis|Dal|Seit
terminadas|finished|視聴済み|concluídas|terminées|completate|abgeschlossen
viendo ahora|watching now|視聴中|assistindo agora|en cours|in visione|läuft gerade
mejor racha|best streak|最長連続|melhor sequência|meilleure série|serie migliore|beste Serie
El registro diario empezó hace poco: el gráfico se irá llenando a medida que veas episodios.|Daily tracking started recently. The chart fills in as you watch episodes.|毎日の記録は始まったばかりです。エピソードを見るとグラフが埋まっていきます。|O registro diário começou há pouco. O gráfico se preenche conforme você assiste.|Le suivi quotidien vient de commencer. Le graphique se remplira au fil des épisodes.|Il registro giornaliero è iniziato da poco. Il grafico si riempirà guardando episodi.|Die tägliche Aufzeichnung hat gerade begonnen. Das Diagramm füllt sich mit jeder Folge.
Prueba el servidor principal o cambia la calidad en el reproductor. Las pistas en español dependen de cada episodio.|Try the main server or change the quality in the player. Available tracks depend on each episode.|メインサーバーを試すか、プレーヤーで画質を変更してください。音声と字幕はエピソードによって異なります。|Tente o servidor principal ou mude a qualidade no player. As faixas disponíveis dependem de cada episódio.|Essayez le serveur principal ou changez la qualité dans le lecteur. Les pistes dépendent de chaque épisode.|Prova il server principale o cambia la qualità nel player. Le tracce dipendono da ogni episodio.|Versuche den Hauptserver oder ändere die Qualität im Player. Verfügbare Spuren hängen von der Folge ab.
Inicia sesión en la misma cuenta en tus dispositivos. Puedes importar tu lista de AniList o MyAnimeList desde Biblioteca.|Sign in to the same account on your devices. You can import your AniList or MyAnimeList list from Library.|各端末で同じアカウントにログインしてください。AniListやMyAnimeListのリストはライブラリから取り込めます。|Entre na mesma conta nos seus dispositivos. Você pode importar sua lista do AniList ou MyAnimeList na Biblioteca.|Connectez-vous au même compte sur vos appareils. Importez votre liste AniList ou MyAnimeList depuis la Bibliothèque.|Accedi con lo stesso account sui tuoi dispositivi. Puoi importare la lista AniList o MyAnimeList dalla Libreria.|Melde dich auf deinen Geräten mit demselben Konto an. Deine AniList- oder MyAnimeList-Liste importierst du in der Bibliothek.
Fuentes|Sources|データ提供元|Fontes|Sources|Fonti|Quellen
Las fichas y el calendario también usan datos de AniList y Kitsu. Los fondos, logos y sinopsis en español proceden de TMDB cuando están disponibles.|Title pages and the schedule also use data from AniList and Kitsu. Backgrounds, logos and translated summaries come from TMDB when available.|作品ページと放送予定にはAniListとKitsuのデータも使用しています。背景、ロゴ、翻訳あらすじはTMDBから取得します。|As páginas e o calendário também usam dados do AniList e Kitsu. Fundos, logos e sinopses vêm do TMDB quando disponíveis.|Les fiches et le calendrier utilisent aussi AniList et Kitsu. Les fonds, logos et résumés viennent de TMDB si disponibles.|Le schede e il calendario usano anche dati di AniList e Kitsu. Sfondi, loghi e trame vengono da TMDB se disponibili.|Titelseiten und Kalender nutzen auch Daten von AniList und Kitsu. Hintergründe, Logos und Inhaltsangaben kommen, falls verfügbar, von TMDB.
RE:OTAKU no aloja los vídeos. Usa la API de TMDB sin estar avalado ni certificado por TMDB.|RE:OTAKU doesn’t host the videos. This product uses the TMDB API but is not endorsed or certified by TMDB.|RE:OTAKUは動画をホストしていません。TMDB APIを使用していますが、TMDBの承認や認定は受けていません。|RE:OTAKU não hospeda os vídeos. Usa a API do TMDB, mas não é endossado nem certificado pelo TMDB.|RE:OTAKU n’héberge pas les vidéos. Il utilise l’API TMDB sans être approuvé ni certifié par TMDB.|RE:OTAKU non ospita i video. Usa l’API di TMDB ma non è approvato né certificato da TMDB.|RE:OTAKU hostet die Videos nicht. Es nutzt die TMDB-API, wird aber von TMDB weder unterstützt noch zertifiziert.
Contacto|Contact|お問い合わせ|Contato|Contact|Contatti|Kontakt
Comparte preguntas, errores o sugerencias en la|Share questions, bugs or suggestions in the|質問・不具合・ご要望はこちら：|Compartilhe dúvidas, erros ou sugestões na|Partagez questions, erreurs ou suggestions dans la|Condividi domande, errori o suggerimenti nella|Fragen, Fehler oder Vorschläge gerne in der
comunidad|community|コミュニティ|comunidade|communauté|community|Community
o el chat.|or the chat.|またはチャット。|ou no chat.|ou le chat.|o nella chat.|oder im Chat.
Para solicitudes de retirada, consulta|For removal requests, see|削除のご依頼はこちら：|Para pedidos de remoção, consulte|Pour les demandes de retrait, voir|Per richieste di rimozione, vedi|Für Löschanfragen siehe
Derechos de autor|Copyright|著作権|Direitos autorais|Droits d’auteur|Diritto d’autore|Urheberrecht
Privacidad|Privacy|プライバシー|Privacidade|Confidentialité|Privacy|Datenschutz
Qué datos guarda el sitio|What the app stores|保存されるデータ|Que dados são guardados|Données enregistrées|Quali dati vengono salvati|Welche Daten gespeichert werden
Si creas una cuenta, Supabase Auth gestiona el inicio de sesión. RE:OTAKU guarda tu perfil, biblioteca, progreso y los comentarios o mensajes que decidas publicar.|If you create an account, Supabase Auth handles sign-in. RE:OTAKU stores your profile, library, progress and any comments or messages you choose to post.|アカウントを作成すると、ログインはSupabase Authが処理します。RE:OTAKUはプロフィール、ライブラリ、視聴状況、投稿したコメントやメッセージを保存します。|Se você criar uma conta, o Supabase Auth cuida do login. O RE:OTAKU guarda seu perfil, biblioteca, progresso e o que você publicar.|Si vous créez un compte, Supabase Auth gère la connexion. RE:OTAKU enregistre profil, bibliothèque, progression et ce que vous publiez.|Se crei un account, Supabase Auth gestisce l’accesso. RE:OTAKU salva profilo, libreria, progressi e ciò che pubblichi.|Wenn du ein Konto erstellst, übernimmt Supabase Auth die Anmeldung. RE:OTAKU speichert Profil, Bibliothek, Fortschritt und deine Beiträge.
Servicios externos|External services|外部サービス|Serviços externos|Services externes|Servizi esterni|Externe Dienste
Al cargar imágenes, vídeos o GIF, tu navegador puede conectarse a proveedores externos como ani.pm, AniList, Kitsu, TMDB, YouTube y GIPHY.|When loading images, videos or GIFs, the app may connect to external providers such as ani.pm, AniList, Kitsu, TMDB, YouTube and GIPHY.|画像・動画・GIFの読み込み時に、ani.pm、AniList、Kitsu、TMDB、YouTube、GIPHYなどの外部サービスに接続することがあります。|Ao carregar imagens, vídeos ou GIFs, o app pode se conectar a ani.pm, AniList, Kitsu, TMDB, YouTube e GIPHY.|Pour charger images, vidéos ou GIF, l’app peut se connecter à ani.pm, AniList, Kitsu, TMDB, YouTube et GIPHY.|Caricando immagini, video o GIF, l’app può connettersi a ani.pm, AniList, Kitsu, TMDB, YouTube e GIPHY.|Beim Laden von Bildern, Videos oder GIFs kann sich die App mit ani.pm, AniList, Kitsu, TMDB, YouTube und GIPHY verbinden.
Borrar tus datos|Delete your data|データの削除|Apagar seus dados|Supprimer vos données|Eliminare i tuoi dati|Deine Daten löschen
Puedes borrar los datos locales en Ajustes. Para solicitar la eliminación de tu cuenta, contacta con la administración del sitio.|You can delete local data in Settings. To have your account deleted, contact the administrators.|端末内のデータは設定から削除できます。アカウントの削除は管理者にご連絡ください。|Você pode apagar os dados locais em Ajustes. Para excluir sua conta, fale com a administração.|Supprimez les données locales dans les réglages. Pour supprimer votre compte, contactez l’administration.|Puoi eliminare i dati locali nelle Impostazioni. Per eliminare l’account, contatta l’amministrazione.|Lokale Daten löschst du in den Einstellungen. Für die Löschung deines Kontos wende dich an die Verwaltung.
Condiciones de uso|Terms of use|利用規約|Termos de uso|Conditions d’utilisation|Condizioni d’uso|Nutzungsbedingungen
Al usar RE:OTAKU, aceptas estas condiciones.|By using RE:OTAKU you accept these terms.|RE:OTAKUを利用すると、この規約に同意したものとみなされます。|Ao usar o RE:OTAKU, você aceita estes termos.|En utilisant RE:OTAKU, vous acceptez ces conditions.|Usando RE:OTAKU accetti queste condizioni.|Mit der Nutzung von RE:OTAKU akzeptierst du diese Bedingungen.
El servicio|The service|サービスについて|O serviço|Le service|Il servizio|Der Dienst
La disponibilidad de los vídeos, las pistas de audio y los subtítulos depende de los proveedores. El servicio se ofrece tal cual.|Video, audio track and subtitle availability depends on the providers. The service is provided as is.|動画・音声・字幕の提供状況は提供元によります。本サービスは現状のまま提供されます。|A disponibilidade de vídeos, áudio e legendas depende dos provedores. O serviço é oferecido como está.|La disponibilité des vidéos, pistes audio et sous-titres dépend des fournisseurs. Le service est fourni tel quel.|La disponibilità di video, audio e sottotitoli dipende dai fornitori. Il servizio è offerto così com’è.|Videos, Tonspuren und Untertitel hängen von den Anbietern ab. Der Dienst wird ohne Gewähr bereitgestellt.
Mantén tu contraseña en privado. Eres responsable de tus publicaciones. Podemos retirar el acoso, el contenido ilegal y los spoilers sin marcar.|Keep your password private. You are responsible for what you post. We may remove harassment, illegal content and unmarked spoilers.|パスワードは他人に教えないでください。投稿には責任を負っていただきます。嫌がらせ、違法な内容、未表示のネタバレは削除することがあります。|Mantenha sua senha privada. Você é responsável pelo que publica. Podemos remover assédio, conteúdo ilegal e spoilers sem aviso.|Gardez votre mot de passe secret. Vous êtes responsable de vos publications. Harcèlement, contenu illégal et spoilers non signalés peuvent être retirés.|Tieni privata la password. Sei responsabile di ciò che pubblichi. Possiamo rimuovere molestie, contenuti illegali e spoiler non segnalati.|Halte dein Passwort geheim. Du bist für deine Beiträge verantwortlich. Belästigung, illegale Inhalte und unmarkierte Spoiler können entfernt werden.
RE:OTAKU integra reproductores externos. Las solicitudes relacionadas con el vídeo deben dirigirse al proveedor correspondiente, como|RE:OTAKU embeds external players. Requests about video should go to the provider concerned, such as|RE:OTAKUは外部プレーヤーを埋め込んでいます。動画に関するご依頼は各提供元へお願いします：|O RE:OTAKU incorpora players externos. Pedidos sobre vídeo devem ir ao provedor, como|RE:OTAKU intègre des lecteurs externes. Les demandes sur les vidéos vont au fournisseur concerné, comme|RE:OTAKU incorpora player esterni. Le richieste sui video vanno al fornitore, come|RE:OTAKU bettet externe Player ein. Anfragen zu Videos gehen an den jeweiligen Anbieter, etwa
Para solicitar la retirada de una imagen o un texto de RE:OTAKU, contacta con la administración e incluye el enlace a la página.|To request the removal of an image or text from RE:OTAKU, contact the administrators and include the link to the page.|RE:OTAKUの画像や文章の削除は、ページのリンクを添えて管理者にご連絡ください。|Para pedir a remoção de uma imagem ou texto, fale com a administração e inclua o link da página.|Pour faire retirer une image ou un texte, contactez l’administration avec le lien de la page.|Per far rimuovere un’immagine o un testo, contatta l’amministrazione con il link della pagina.|Um Bilder oder Texte entfernen zu lassen, wende dich mit dem Seitenlink an die Verwaltung.
Cuéntanos qué te gusta|Tell us what you like|好みを教えてください|Conte do que você gosta|Dites-nous ce que vous aimez|Dicci cosa ti piace|Sag uns, was du magst
Listo|All set|完了|Pronto|Terminé|Fatto|Fertig
Hora local|Local time|現地時間|Hora local|Heure locale|Ora locale|Ortszeit
min por episodio|min per episode|分／話|min por episódio|min par épisode|min a episodio|Min. pro Folge
Racha actual|Current streak|現在の連続|Sequência atual|Série actuelle|Serie attuale|Aktuelle Serie
Spoiler: toca para verlo|Spoiler. Tap to show it|ネタバレ：タップで表示|Spoiler: toque para ver|Spoiler : touchez pour voir|Spoiler: tocca per vedere|Spoiler: zum Anzeigen tippen
Todavía no hay nada que contar|Nothing to count yet|まだ記録がありません|Ainda não há nada para contar|Rien à compter pour l’instant|Ancora niente da contare|Noch nichts zu zählen
Mira un episodio y aquí verás tus horas, tu racha y tus géneros.|Watch an episode and your hours, streak and genres show up here.|エピソードを見ると、視聴時間・連続日数・ジャンルがここに表示されます。|Assista a um episódio e suas horas, sequência e gêneros aparecem aqui.|Regardez un épisode : vos heures, votre série et vos genres s’afficheront ici.|Guarda un episodio: qui vedrai ore, serie e generi.|Sieh dir eine Folge an, dann erscheinen hier Stunden, Serie und Genres.
¿Por qué no encuentro una serie?|Why can’t I find a show?|作品が見つからないのはなぜ？|Por que não encontro uma série?|Pourquoi je ne trouve pas une série ?|Perché non trovo una serie?|Warum finde ich eine Serie nicht?
Busca por el nombre en español, inglés o japonés. La búsqueda también entiende errores al escribir.|Search by its Spanish, English or Japanese name. Search also understands typos.|スペイン語・英語・日本語の名前で検索できます。入力ミスにも対応しています。|Busque pelo nome em espanhol, inglês ou japonês. A busca também entende erros.|Cherchez par son nom espagnol, anglais ou japonais. Les fautes de frappe sont comprises.|Cerca con il nome spagnolo, inglese o giapponese. La ricerca capisce anche gli errori.|Suche nach dem spanischen, englischen oder japanischen Namen. Tippfehler werden erkannt.
¿Cómo cambio entre subtítulos y doblaje?|How do I switch between subtitles and dub?|字幕と吹き替えはどう切り替えますか？|Como alterno entre legenda e dublagem?|Comment passer des sous-titres au doublage ?|Come passo da sottotitoli a doppiaggio?|Wie wechsle ich zwischen Untertiteln und Synchro?
Debajo del vídeo, con SUB y DUB. El episodio sigue por donde ibas.|Under the video, with SUB and DUB. The episode continues where you were.|動画の下のSUBとDUBで切り替えます。続きから再生されます。|Abaixo do vídeo, com SUB e DUB. O episódio continua de onde parou.|Sous la vidéo, avec SUB et DUB. L’épisode reprend où vous en étiez.|Sotto il video, con SUB e DUB. L’episodio riprende da dov’eri.|Unter dem Video mit SUB und DUB. Die Folge läuft an derselben Stelle weiter.
¿Cómo actualizo la app?|How do I update the app?|アプリの更新方法は？|Como atualizo o app?|Comment mettre à jour l’app ?|Come aggiorno l’app?|Wie aktualisiere ich die App?
Cuando hay una versión nueva, la app te avisa al abrirla.|When there is a new version, the app tells you when you open it.|新しいバージョンがあると、起動時にお知らせします。|Quando há uma versão nova, o app avisa ao abrir.|Quand une version est disponible, l’app vous prévient à l’ouverture.|Quando c’è una nuova versione, l’app ti avvisa all’apertura.|Gibt es eine neue Version, sagt es dir die App beim Öffnen.
Sin cuenta|No account|アカウントなし|Sem conta|Sans compte|Senza account|Kein Konto
tus datos se guardan en este dispositivo|your data stays on this device|データはこの端末に保存されます|seus dados ficam neste dispositivo|vos données restent sur cet appareil|i tuoi dati restano su questo dispositivo|deine Daten bleiben auf diesem Gerät
Mi lista|My list|マイリスト|Minha lista|Ma liste|La mia lista|Meine Liste
Perdona: aún no tenemos servidor propio y algunos episodios todavía no traen subtítulos en español. Cuando un episodio no los tiene, sale en inglés. Estamos trabajando en ello.|We don’t have our own server yet, so some episodes may be missing subtitles in your language. When that happens they show in English. We’re working on it.|まだ自社サーバーがないため、お使いの言語の字幕がないエピソードがあります。その場合は英語で表示されます。改善中です。|Ainda não temos servidor próprio e alguns episódios podem não ter legendas no seu idioma. Nesse caso aparecem em inglês. Estamos trabalhando nisso.|Nous n’avons pas encore notre propre serveur : certains épisodes n’ont pas de sous-titres dans votre langue et s’affichent en anglais. Nous y travaillons.|Non abbiamo ancora un nostro server: alcuni episodi non hanno sottotitoli nella tua lingua e appaiono in inglese. Ci stiamo lavorando.|Wir haben noch keinen eigenen Server, daher fehlen manchen Folgen Untertitel in deiner Sprache. Dann erscheinen sie auf Englisch. Wir arbeiten daran.
Resultados|Results|検索結果|Resultados|Résultats|Risultati|Ergebnisse
Tendencias de la semana|Trending this week|今週の人気|Em alta esta semana|Tendances de la semaine|Di tendenza questa settimana|Trends der Woche
Títulos|Titles|作品|Títulos|Titres|Titoli|Titel
Búsqueda completa|Full search|詳細検索|Busca completa|Recherche complète|Ricerca completa|Vollständige Suche
Ver todos los resultados|See all results|すべての結果を見る|Ver todos os resultados|Voir tous les résultats|Vedi tutti i risultati|Alle Ergebnisse ansehen
Preparándolo todo|Setting things up|準備しています|Preparando tudo|On prépare tout|Prepariamo tutto|Alles wird vorbereitet
Preparando tu idioma|Setting up your language|言語を設定しています|Preparando seu idioma|On prépare votre langue|Prepariamo la tua lingua|Deine Sprache wird eingerichtet
Espera un momento, no tardará mucho.|Hold still, it won’t take long.|少々お待ちください。すぐに終わります。|Espere um momento, não vai demorar.|Un instant, ce ne sera pas long.|Un attimo, non ci vorrà molto.|Einen Moment, es dauert nicht lange.
Guardando tus gustos|Saving your taste|好みを保存中|Salvando seus gostos|Enregistrement de vos goûts|Salvataggio dei tuoi gusti|Dein Geschmack wird gespeichert
Eligiendo series para ti|Picking shows for you|おすすめを選択中|Escolhendo séries para você|Sélection de séries pour vous|Scelta delle serie per te|Serien werden ausgewählt
Descargando las portadas|Getting the artwork|アートワークを取得中|Baixando as capas|Chargement des affiches|Caricamento delle copertine|Bilder werden geladen
Poniendo los nombres en tu idioma|Putting names in your language|作品名を翻訳中|Colocando os nomes no seu idioma|Les titres dans votre langue|I titoli nella tua lingua|Titel in deiner Sprache
Cargando los textos|Loading the text|テキストを読み込み中|Carregando os textos|Chargement des textes|Caricamento dei testi|Texte werden geladen
Casi listo|Almost ready|もうすぐ完了|Quase pronto|Presque prêt|Quasi pronto|Fast fertig
¿Te gusta?|Do you like it?|好きですか？|Você gosta?|Vous aimez ?|Ti piace?|Gefällt dir das?
No la he visto|Haven’t seen it|見ていない|Não vi|Pas vu|Non l’ho vista|Nicht gesehen
No es para mí|Not for me|好みじゃない|Não é para mim|Pas pour moi|Non fa per me|Nichts für mich
Me gusta|Like|いいね|Curtir|J’aime|Mi piace|Gefällt mir
No me gusta|I don’t like it|好きではない|Não gosto|Je n’aime pas|Non mi piace|Gefällt mir nicht
¡Perfecto!|Perfect!|完璧です！|Perfeito!|Parfait !|Perfetto!|Perfekt!
Con esto ya sabemos por dónde empezar.|Now we know where to start.|これでおすすめを始められます。|Agora sabemos por onde começar.|On sait par où commencer.|Ora sappiamo da dove iniziare.|Jetzt wissen wir, wo wir anfangen.
Rendimiento|Performance|パフォーマンス|Desempenho|Performances|Prestazioni|Leistung
Efectos|Effects|エフェクト|Efeitos|Effets|Effetti|Effekte
Completos|Full|フル|Completos|Complets|Completi|Voll
Ligeros|Light|軽量|Leves|Légers|Leggeri|Leicht
Ligeros quita el cristal, las sombras y parte del movimiento para que la app vaya más fluida. Automático los quita solo si tu teléfono lo necesita.|Light removes the glass, shadows and some motion so the app runs smoother. Automatic does it only if your phone needs it.|「軽量」はガラス効果・影・一部の動きを省いて動作を滑らかにします。「自動」は必要な端末でのみ適用されます。|Leves remove o vidro, as sombras e parte do movimento para o app ficar mais fluido. Automático faz isso só se o celular precisar.|Légers retire le verre, les ombres et une partie des animations pour plus de fluidité. Automatique ne le fait que si votre téléphone en a besoin.|Leggeri toglie vetro, ombre e parte del movimento per una app più fluida. Automatico lo fa solo se il telefono ne ha bisogno.|Leicht entfernt Glas, Schatten und einige Bewegungen, damit die App flüssiger läuft. Automatisch tut das nur, wenn dein Telefon es braucht.
Modo ligero activado. Puedes cambiarlo en Ajustes.|Light mode is on. You can change it in Settings.|軽量モードをオンにしました。設定で変更できます。|Modo leve ativado. Você pode mudar em Ajustes.|Mode léger activé. Modifiable dans les réglages.|Modalità leggera attiva. Puoi cambiarla nelle Impostazioni.|Leichter Modus aktiv. In den Einstellungen änderbar.
Automático|Automatic|自動|Automático|Automatique|Automatico|Automatisch
N.º 1|No. 1|1位|N.º 1|N° 1|N. 1|Nr. 1
Temas|Themes|テーマ|Temas|Thèmes|Temi|Themen
Instituto, militar, venganza…|High school, military, revenge…|学校、軍隊、復讐…|Escola, militar, vingança…|Lycée, militaire, vengeance…|Liceo, militare, vendetta…|Schule, Militär, Rache…
Elige un tema|Choose a theme|テーマを選択|Escolha um tema|Choisissez un thème|Scegli un tema|Wähle ein Thema
Ver series|Show results|作品を見る|Ver séries|Voir les séries|Vedi le serie|Serien anzeigen
Temas parecidos|Matching themes|近いテーマ|Temas parecidos|Thèmes proches|Temi simili|Ähnliche Themen
Ningún tema con esas palabras. Prueba otras.|No theme matches those words. Try others.|該当するテーマがありません。|Nenhum tema com essas palavras. Tente outras.|Aucun thème avec ces mots.|Nessun tema con queste parole.|Kein Thema mit diesen Wörtern.
Cinco temas como máximo|Five themes at most|テーマは5つまで|Cinco temas no máximo|Cinq thèmes maximum|Cinque temi al massimo|Höchstens fünf Themen
Dónde y cuándo|Where and when|舞台|Onde e quando|Où et quand|Dove e quando|Wo und wann
Público|Audience|対象|Público|Public|Pubblico|Zielgruppe
Instituto|High school|学園|Escola|Lycée|Liceo|Schule
Militar|Military|ミリタリー|Militar|Militaire|Militare|Militär
Venganza|Revenge|復讐|Vingança|Vengeance|Vendetta|Rache
Viajes en el tiempo|Time travel|タイムトラベル|Viagem no tempo|Voyage dans le temps|Viaggi nel tempo|Zeitreisen
Crimen y mafia|Crime and mafia|犯罪・マフィア|Crime e máfia|Crime et mafia|Crimine e mafia|Verbrechen und Mafia
Supervivencia|Survival|サバイバル|Sobrevivência|Survie|Sopravvivenza|Überleben
Familia elegida|Found family|疑似家族|Família escolhida|Famille choisie|Famiglia scelta|Wahlfamilie
Samuráis|Samurai|侍|Samurais|Samouraïs|Samurai|Samurai
Ciberpunk|Cyberpunk|サイバーパンク|Cyberpunk|Cyberpunk|Cyberpunk|Cyberpunk
Vampiros|Vampires|吸血鬼|Vampiros|Vampires|Vampiri|Vampire
Para relajarse|To unwind|癒やし|Para relaxar|Pour se détendre|Per rilassarsi|Zum Entspannen
Dioses|Gods|神々|Deuses|Dieux|Dei|Götter
Para llorar|To cry|泣ける|Para chorar|Pour pleurer|Per piangere|Zum Weinen
Lo próximo|Up next|次の放送|A seguir|À suivre|Prossimamente|Als Nächstes
Disponibles|Available|配信中|Disponíveis|Disponibles|Disponibili|Verfügbar
Nada este día con este filtro.|Nothing this day with this filter.|この日は該当なし|Nada neste dia com este filtro.|Rien ce jour avec ce filtre.|Niente in questo giorno.|An diesem Tag nichts.
Mañana|Tomorrow|明日|Amanhã|Demain|Domani|Morgen
Pendientes|Plan to watch|見る予定|Planejados|À voir|Da vedere|Geplant
Abandonados|Dropped|中断|Abandonados|Abandonnés|Abbandonati|Abgebrochen
Favorito|Favorite|お気に入り|Favorito|Favori|Preferito|Favorit
Quitar de la biblioteca|Remove from library|ライブラリから削除|Remover da biblioteca|Retirer de la bibliothèque|Rimuovi dalla libreria|Aus Bibliothek entfernen
No me interesa|Not interested|興味なし|Não me interessa|Pas intéressé|Non mi interessa|Kein Interesse
Finalizada|Finished|完結|Finalizada|Terminée|Conclusa|Abgeschlossen
condiciones|terms|利用規約|termos|conditions|condizioni|Bedingungen
privacidad|privacy policy|プライバシー|privacidade|confidentialité|privacy|Datenschutz
Ver menos|Show less|閉じる|Ver menos|Voir moins|Mostra meno|Weniger
Controles|Controls|操作|Controles|Commandes|Controlli|Steuerung
Si lo apagas, sigue directamente donde lo dejaste.|When off, it resumes right where you left off.|オフにすると続きからすぐ再生します。|Desligado, continua de onde parou.|Désactivé, la lecture reprend où vous étiez.|Se disattivo, riprende da dove eri.|Aus: setzt direkt dort fort, wo du warst.
Vuelve a los ajustes de fábrica. Tu biblioteca, tu historial y tus descargas se quedan como están.|Back to the original settings. Your library, history and downloads stay as they are.|初期設定に戻します。ライブラリ・履歴・ダウンロードはそのままです。|Volta às configurações originais. Biblioteca, histórico e downloads ficam como estão.|Retour aux réglages d’origine. Bibliothèque, historique et téléchargements restent.|Torna alle impostazioni originali. Libreria, cronologia e download restano.|Zurück zu den Werkseinstellungen. Bibliothek, Verlauf und Downloads bleiben.
Los episodios empiezan con audio original. En el reproductor puedes elegir otra pista si el proveedor la ofrece.|Episodes start with the original audio. In the player you can pick another track if the provider offers it.|エピソードは原音で始まります。提供があればプレーヤーで変更できます。|Os episódios começam com o áudio original. No player você pode escolher outra faixa.|Les épisodes démarrent en version originale. Le lecteur permet de changer de piste.|Gli episodi partono in lingua originale. Nel player puoi cambiare traccia.|Folgen starten im Originalton. Im Player kannst du eine andere Spur wählen.
Nada descargado todavía.|Nothing downloaded yet.|まだありません。|Nada baixado ainda.|Rien de téléchargé.|Ancora niente.|Noch nichts heruntergeladen.
Ver descargas|View downloads|ダウンロードを見る|Ver downloads|Voir les téléchargements|Vedi download|Downloads ansehen
Libera el espacio que ocupan los episodios guardados.|Free the space used by saved episodes.|保存したエピソードの容量を解放します。|Libera o espaço dos episódios salvos.|Libère l’espace des épisodes enregistrés.|Libera lo spazio degli episodi salvati.|Gibt den Platz gespeicherter Folgen frei.
Tendencia|Trending|トレンド|Em alta|Tendances|Di tendenza|Trend
Nota|Score|スコア|Nota|Note|Voto|Bewertung
Tema|Theme|テーマ|Tema|Thème|Tema|Design
Tiempo de reproducción|Watch time|視聴時間|Tempo assistido|Temps de visionnage|Tempo di visione|Wiedergabezeit
Mostrar títulos para mayores de 18 años|Show titles for adults (18+)|18歳以上向け作品を表示|Mostrar títulos para maiores de 18|Afficher les titres pour adultes|Mostra titoli per adulti|Titel ab 18 anzeigen
Activado por defecto. Desactívalo para ocultar el contenido para adultos.|On by default. Turn it off to hide adult content.|初期設定はオンです。オフにすると非表示になります。|Ativado por padrão. Desative para ocultar.|Activé par défaut. Désactivez pour masquer.|Attivo di default. Disattiva per nascondere.|Standardmäßig an. Zum Ausblenden ausschalten.
Mensaje de voz · ya no disponible|Voice message · no longer available|音声メッセージ · 利用不可|Mensagem de voz · indisponível|Message vocal · indisponible|Messaggio vocale · non disponibile|Sprachnachricht · nicht verfügbar
Todavía no hay nada aquí|Nothing here yet|まだ何もありません|Ainda não há nada aqui|Rien ici pour l’instant|Ancora niente qui|Noch nichts hier
Nada por aquí todavía.|Nothing here yet.|まだ何もありません。|Nada por aqui ainda.|Rien ici pour l’instant.|Ancora niente qui.|Noch nichts hier.
Abre el menú de una portada y toca Favorito.|Open a poster’s menu and tap Favorite.|ポスターのメニューからお気に入りを選択。|Abra o menu de um pôster e toque em Favorito.|Ouvrez le menu d’une affiche et touchez Favori.|Apri il menu di una locandina e tocca Preferito.|Öffne das Menü eines Posters und tippe auf Favorit.
Inicia sesión para comentar.|Sign in to comment.|コメントするにはログイン。|Entre para comentar.|Connectez-vous pour commenter.|Accedi per commentare.|Melde dich zum Kommentieren an.
Lo que se está hablando en RE:OTAKU.|What people are talking about on RE:OTAKU.|RE:OTAKUで話題のこと。|O que estão falando no RE:OTAKU.|Ce dont on parle sur RE:OTAKU.|Di cosa si parla su RE:OTAKU.|Worüber auf RE:OTAKU gesprochen wird.
Lo que todo el mundo está viendo ahora|What everyone is watching now|いまみんなが見ている作品|O que todos estão vendo agora|Ce que tout le monde regarde|Quello che tutti guardano ora|Was gerade alle schauen
Renovando la conexión|Reconnecting|再接続中|Reconectando|Reconnexion|Riconnessione|Verbindung wird erneuert
Ver todos|See all|すべて見る|Ver todos|Tout voir|Vedi tutti|Alle ansehen
AniList todavía no tiene biografía para este perfil.|AniList has no biography for this profile yet.|AniListにはまだこのプロフィールの紹介がありません。|O AniList ainda não tem biografia deste perfil.|AniList n’a pas encore de biographie pour ce profil.|AniList non ha ancora una biografia per questo profilo.|AniList hat noch keine Biografie zu diesem Profil.
Guardado|Saved|保存済み|Salvo|Enregistré|Salvato|Gespeichert
Guardado en tu biblioteca|Saved to your library|ライブラリに保存しました|Salvo na sua biblioteca|Enregistré dans ta bibliothèque|Salvato nella tua libreria|In deiner Bibliothek gespeichert
Quitado de tu biblioteca|Removed from your library|ライブラリから削除しました|Removido da sua biblioteca|Retiré de ta bibliothèque|Rimosso dalla tua libreria|Aus deiner Bibliothek entfernt
Aún no tienes manga guardado|No saved manga yet|保存したマンガはまだありません|Ainda não há mangá salvo|Aucun manga enregistré|Nessun manga salvato|Noch kein Manga gespeichert
Toca Guardar en cualquier manga para tenerlo aquí.|Tap Save on any manga to keep it here.|マンガの「保存」をタップするとここに表示されます。|Toque em Salvar em qualquer mangá para tê-lo aqui.|Touche Enregistrer sur un manga pour le garder ici.|Tocca Salva su un manga per tenerlo qui.|Tippe bei einem Manga auf Sichern, um ihn hier zu haben.
Explorar manga|Browse manga|マンガを探す|Explorar mangá|Parcourir les mangas|Esplora manga|Manga entdecken
Sexo|Gender|性別|Gênero|Genre|Genere|Geschlecht
Ocultar lo que ya tengo|Hide what I already have|保存済みを非表示|Ocultar o que já tenho|Masquer ce que j’ai déjà|Nascondi ciò che ho già|Bereits Gespeichertes ausblenden
Lista de episodios|Episode list|エピソード一覧|Lista de episódios|Liste des épisodes|Elenco episodi|Episodenliste
Horizontal|Horizontal|横スクロール|Horizontal|Horizontal|Orizzontale|Horizontal
Cambiar orientación|Change orientation|向きを変更|Mudar orientação|Changer l’orientation|Cambia orientamento|Ausrichtung ändern
Horizontal: desliza a izquierda y derecha. Vertical: desliza arriba y abajo.|Horizontal: swipe left and right. Vertical: swipe up and down.|横：左右にスワイプ。縦：上下にスワイプ。|Horizontal: deslize para os lados. Vertical: deslize para cima e para baixo.|Horizontal : balaie à gauche et à droite. Vertical : balaie vers le haut et le bas.|Orizzontale: scorri a destra e sinistra. Verticale: scorri su e giù.|Horizontal: nach links und rechts wischen. Vertikal: nach oben und unten wischen.
Seguir leyendo|Continue reading|続きを読む|Continuar lendo|Continuer la lecture|Continua a leggere|Weiterlesen
Cap.|Ch.|第|Cap.|Ch.|Cap.|Kap.
Cultivo, artes marciales y más|Cultivation, martial arts and more|修行、武侠など|Cultivo, artes marciais e mais|Cultivation, arts martiaux et plus|Coltivazione, arti marziali e altro|Kultivierung, Kampfkunst und mehr
Estrenos de Japón, con subtítulos y doblaje|New from Japan, subbed and dubbed|日本の最新話、字幕・吹替|Estreias do Japão, legendadas e dubladas|Nouveautés du Japon, en VOSTFR et VF|Novità dal Giappone, sottotitolate e doppiate|Neu aus Japan, mit Untertiteln und Synchro
WeebCentral viene incluido. Puedes añadir más fuentes cuando quieras.|WeebCentral is built in. You can add more sources any time.|WeebCentralを内蔵。ソースはいつでも追加できます。|O WeebCentral vem incluído. Você pode adicionar mais fontes quando quiser.|WeebCentral est inclus. Tu peux ajouter d’autres sources quand tu veux.|WeebCentral è incluso. Puoi aggiungere altre fonti quando vuoi.|WeebCentral ist dabei. Weitere Quellen kannst du jederzeit hinzufügen.
Algunas series no están en WeebCentral. Puedes añadir otra fuente.|Some series aren't on WeebCentral. You can add another source.|ライセンスの関係でWeebCentralにない作品もあります。別のソースを追加できます。|Algumas séries não estão no WeebCentral por licença. Você pode adicionar outra fonte.|Certaines séries ne sont pas sur WeebCentral pour des raisons de licence. Tu peux ajouter une autre source.|Alcune serie non sono su WeebCentral per motivi di licenza. Puoi aggiungere un'altra fonte.|Manche Serien sind aus Lizenzgründen nicht auf WeebCentral. Du kannst eine andere Quelle hinzufügen.
Mover el banner al inclinar el teléfono|Move the banner when you tilt the phone|端末を傾けるとバナーが動く|Mover o banner ao inclinar o telefone|Bouger la bannière en inclinant le téléphone|Muovi il banner inclinando il telefono|Banner beim Neigen des Handys bewegen
Efecto de profundidad con el giroscopio.|A depth effect using the gyroscope.|ジャイロによる奥行き効果。|Efeito de profundidade com o giroscópio.|Effet de profondeur avec le gyroscope.|Effetto profondità con il giroscopio.|Tiefeneffekt mit dem Gyroskop.
Este capítulo no está disponible|This chapter isn't available|この章は利用できません|Este capítulo não está disponível|Ce chapitre n’est pas disponible|Questo capitolo non è disponibile|Dieses Kapitel ist nicht verfügbar
La fuente ya no lo tiene. Prueba otro capítulo.|The source no longer has it. Try another chapter.|ソースにもうありません。別の章をお試しください。|A fonte não o tem mais. Tente outro capítulo.|La source ne l’a plus. Essaie un autre chapitre.|La fonte non lo ha più. Prova un altro capitolo.|Die Quelle hat es nicht mehr. Versuch ein anderes Kapitel.
Ir al episodio|Go to episode|エピソードへ移動|Ir para o episódio|Aller à l’épisode|Vai all’episodio|Zur Folge
Conversación sobre la serie completa. Evita los spoilers.|Talk about the whole series. Avoid spoilers.|シリーズ全体についての会話です。ネタバレは控えてください。|Conversa sobre a série inteira. Evite spoilers.|Discussion sur toute la série. Évite les spoilers.|Conversazione sull’intera serie. Evita gli spoiler.|Gespräch über die ganze Serie. Bitte keine Spoiler.
Buscar manga, manhwa…|Search manga, manhwa…|マンガ・マンファを検索…|Buscar mangá, manhwa…|Rechercher un manga, manhwa…|Cerca manga, manhwa…|Manga, Manhwa suchen…
Manga en tendencia|Trending manga|話題のマンガ|Mangás em alta|Mangas tendance|Manga di tendenza|Angesagte Manga
Oficial|Official|公式|Oficial|Officiel|Ufficiale|Offiziell
Ver todo el manga|See all manga|マンガをすべて見る|Ver todos os mangás|Voir tous les mangas|Vedi tutti i manga|Alle Manga ansehen
No se pudo buscar. Toca para reintentar.|Search failed. Tap to try again.|検索できませんでした。タップして再試行|Não foi possível buscar. Toque para tentar de novo.|Recherche impossible. Touchez pour réessayer.|Ricerca non riuscita. Tocca per riprovare.|Suche fehlgeschlagen. Zum Wiederholen tippen.
Tipo de búsqueda|Search type|検索の種類|Tipo de busca|Type de recherche|Tipo di ricerca|Suchart
Te enviamos un correo. Ábrelo en este teléfono y toca Abrir RE:OTAKU para activar tu cuenta.|We sent you an email. Open it on this phone and tap Open RE:OTAKU to activate your account.|メールを送信しました。このスマホで開き、「RE:OTAKUを開く」をタップしてアカウントを有効にしてください。|Enviamos um e-mail. Abra-o neste celular e toque em Abrir RE:OTAKU para ativar sua conta.|Nous vous avons envoyé un e-mail. Ouvrez-le sur ce téléphone et touchez Ouvrir RE:OTAKU pour activer votre compte.|Ti abbiamo inviato un'email. Aprila su questo telefono e tocca Apri RE:OTAKU per attivare l'account.|Wir haben dir eine E-Mail geschickt. Öffne sie auf diesem Handy und tippe auf RE:OTAKU öffnen, um dein Konto zu aktivieren.
Tu cuenta aún no está activada. Te enviamos un correo nuevo: ábrelo en este teléfono y toca Abrir RE:OTAKU.|Your account isn't activated yet. We sent you a new email: open it on this phone and tap Open RE:OTAKU.|アカウントはまだ有効になっていません。新しいメールを送信しました。このスマホで開き、「RE:OTAKUを開く」をタップしてください。|Sua conta ainda não foi ativada. Enviamos um novo e-mail: abra-o neste celular e toque em Abrir RE:OTAKU.|Votre compte n'est pas encore activé. Nous vous avons envoyé un nouvel e-mail : ouvrez-le sur ce téléphone et touchez Ouvrir RE:OTAKU.|Il tuo account non è ancora attivo. Ti abbiamo inviato una nuova email: aprila su questo telefono e tocca Apri RE:OTAKU.|Dein Konto ist noch nicht aktiviert. Wir haben dir eine neue E-Mail geschickt: Öffne sie auf diesem Handy und tippe auf RE:OTAKU öffnen.
El enlace del correo ha caducado. Inicia sesión con tu correo y contraseña y te enviaremos uno nuevo.|That email link has expired. Sign in with your email and password and we'll send you a new one.|メールのリンクの有効期限が切れています。メールアドレスとパスワードでログインすると、新しいリンクをお送りします。|O link do e-mail expirou. Entre com seu e-mail e senha e enviaremos um novo.|Ce lien e-mail a expiré. Connectez-vous avec votre e-mail et votre mot de passe et nous vous en enverrons un nouveau.|Il link dell'email è scaduto. Accedi con email e password e te ne invieremo uno nuovo.|Der E-Mail-Link ist abgelaufen. Melde dich mit E-Mail und Passwort an, dann schicken wir dir einen neuen.
Aún no hay capítulos en tu idioma|No chapters in your language yet|あなたの言語の章はまだありません|Ainda não há capítulos no seu idioma|Pas encore de chapitres dans ta langue|Ancora nessun capitolo nella tua lingua|Noch keine Kapitel in deiner Sprache
Esta serie todavía no tiene capítulos en WeebCentral.|This series has no chapters on WeebCentral yet.|このシリーズにはアプリの言語の章がWeebCentralにありません。|Esta série não tem capítulos no idioma do app no WeebCentral.|Cette série n’a pas de chapitres dans la langue de l’app sur WeebCentral.|Questa serie non ha capitoli nella lingua dell’app su WeebCentral.|Diese Serie hat auf WeebCentral keine Kapitel in der App-Sprache.
Populares|Popular|人気|Populares|Populaires|Popolari|Beliebt
Lo más seguido, listo para leer|Most followed, ready to read|フォロー数トップ、すぐ読める|Os mais seguidos, prontos para ler|Les plus suivis, prêts à lire|I più seguiti, pronti da leggere|Am meisten verfolgt, sofort lesbar
Capítulos nuevos|New chapters|新着の章|Capítulos novos|Nouveaux chapitres|Nuovi capitoli|Neue Kapitel
Actualizados hace poco|Recently updated|最近更新|Atualizados recentemente|Mis à jour récemment|Aggiornati di recente|Kürzlich aktualisiert
Comedia|Comedy|コメディ|Comédia|Comédie|Commedia|Komödie
Aún no hay resumen del episodio.|No summary for this episode yet.|あらすじはまだありません。|Ainda não há resumo do episódio.|Pas encore de résumé.|Ancora nessun riassunto.|Noch keine Zusammenfassung.
Sin resumen por ahora.|No summary yet.|まだあらすじはありません。|Sem resumo por enquanto.|Pas de résumé pour le moment.|Nessuna trama per ora.|Noch keine Zusammenfassung.
Actor|Actor|俳優|Ator|Acteur|Attore|Schauspieler
Aparece en|Appears in|出演作品|Aparece em|Apparaît dans|Appare in|Erscheint in
Guardado en biblioteca|Saved to library|ライブラリに保存済み|Salvo na biblioteca|Enregistré dans la bibliothèque|Salvato nella libreria|In der Mediathek gespeichert
Descargar desde la web|Download from the website|ウェブからダウンロード|Baixar pelo site|Télécharger depuis le site|Scarica dal sito|Von der Website laden
No se pudo instalar aquí. Descarga la versión nueva desde la web: tu biblioteca se conserva.|It couldn’t install here. Get the new version from the website: your library stays.|ここではインストールできませんでした。ウェブから新しい版を入手してください。ライブラリは残ります。|Não foi possível instalar aqui. Baixe a nova versão pelo site: sua biblioteca fica.|Installation impossible ici. Prenez la nouvelle version sur le site : votre bibliothèque reste.|Impossibile installare qui. Scarica la nuova versione dal sito: la libreria resta.|Hier ließ sich nichts installieren. Hol die neue Version von der Website: deine Bibliothek bleibt.
Aún no hay sinopsis.|No synopsis yet.|あらすじはまだありません。|Ainda não há sinopse.|Pas encore de synopsis.|Ancora nessuna trama.|Noch keine Inhaltsangabe.
Título por anunciar|Title to be announced|タイトル未発表|Título a anunciar|Titre à venir|Titolo da annunciare|Titel folgt
Los colores del episodio|The colors of this episode|このエピソードの色|As cores do episódio|Les couleurs de l’épisode|I colori dell’episodio|Die Farben der Folge
Sus colores|Its colors|この作品の色|Suas cores|Ses couleurs|I suoi colori|Ihre Farben
Volver al reproductor|Back to the player|プレーヤーに戻る|Voltar ao player|Retour au lecteur|Torna al player|Zurück zum Player
Descubrir|Discover|見つける|Descobrir|Découvrir|Scopri|Entdecken
Tuyo|Yours|マイページ|Seu|À vous|Tuoi|Deins
Con amigos|With friends|友だちと|Com amigos|Entre amis|Con gli amici|Mit Freunden
Cuenta|Account|アカウント|Conta|Compte|Account|Konto
Emotivo|Emotional|感動|Emocionante|Émouvant|Emozionante|Emotional
Elige un género y te proponemos una serie|Pick a genre and we’ll suggest a show|ジャンルを選ぶと作品を提案します|Escolha um gênero e sugerimos uma série|Choisissez un genre, on vous propose une série|Scegli un genere e ti proponiamo una serie|Genre wählen, wir schlagen eine Serie vor
Acerca de RE:OTAKU|About RE:OTAKU|RE:OTAKUについて|Sobre o RE:OTAKU|À propos de RE:OTAKU|Info su RE:OTAKU|Über RE:OTAKU
Informar de un problema|Report a problem|問題を報告|Relatar um problema|Signaler un problème|Segnala un problema|Problem melden
Pedir un anime|Request an anime|アニメをリクエスト|Pedir um anime|Demander un anime|Richiedi un anime|Anime wünschen
Cerrar sesión|Sign out|ログアウト|Sair|Se déconnecter|Esci|Abmelden
Iniciar sesión o crear cuenta|Sign in or create account|ログイン・新規登録|Entrar ou criar conta|Connexion ou inscription|Accedi o registrati|Anmelden oder registrieren
Perfil, foto y logros|Profile, photo and achievements|プロフィール・写真・実績|Perfil, foto e conquistas|Profil, photo et succès|Profilo, foto e traguardi|Profil, Foto und Erfolge
Buscar en ajustes|Search settings|設定を検索|Buscar nas configurações|Chercher dans les réglages|Cerca nelle impostazioni|Einstellungen durchsuchen
Automática|Automatic|自動|Automática|Automatique|Automatica|Automatisch
Velocidad inicial|Default speed|初期速度|Velocidade inicial|Vitesse par défaut|Velocità iniziale|Standardtempo
Segundos por salto|Skip seconds|スキップ秒数|Segundos por salto|Secondes par saut|Secondi per salto|Sprungsekunden
Saltar automáticamente|Skip automatically|自動スキップ|Pular automaticamente|Passer automatiquement|Salta automaticamente|Automatisch überspringen
Doble toque para saltar|Double tap to skip|ダブルタップでスキップ|Toque duplo para pular|Double appui pour sauter|Doppio tocco per saltare|Doppeltippen zum Springen
Toca dos veces a un lado del vídeo.|Tap twice on either side of the video.|動画の左右を2回タップ。|Toque duas vezes ao lado do vídeo.|Touchez deux fois un côté de la vidéo.|Tocca due volte un lato del video.|Zweimal seitlich ins Video tippen.
Girar en pantalla completa|Rotate in full screen|全画面で回転|Girar em tela cheia|Pivoter en plein écran|Ruota a schermo intero|Im Vollbild drehen
Pone el teléfono en horizontal.|Turns the phone to landscape.|横向きにします。|Coloca o celular na horizontal.|Passe en mode paysage.|Passa in orizzontale.|Wechselt ins Querformat.
Preguntar antes de continuar|Ask before resuming|再開前に確認|Perguntar antes de continuar|Demander avant de reprendre|Chiedi prima di riprendere|Vor Fortsetzen fragen
Modo ambiente|Ambient mode|アンビエント|Modo ambiente|Mode ambiance|Modalità ambiente|Ambiente-Modus
Modo cine|Theater mode|シアター|Modo cinema|Mode cinéma|Modalità cinema|Kinomodus
Ocultar episodios de relleno|Hide filler episodes|フィラー回を隠す|Ocultar fillers|Masquer les fillers|Nascondi filler|Füller ausblenden
Versión preferida|Preferred version|優先バージョン|Versão preferida|Version préférée|Versione preferita|Bevorzugte Version
Así se ven los subtítulos|How subtitles look|字幕の見え方|Como ficam as legendas|Aperçu des sous-titres|Come appaiono i sottotitoli|So sehen Untertitel aus
Tamaño|Size|サイズ|Tamanho|Taille|Dimensione|Größe
Pequeño|Small|小|Pequeno|Petit|Piccolo|Klein
Medio|Medium|中|Médio|Moyen|Medio|Mittel
Normal|Normal|標準|Normal|Normal|Normale|Normal
Grande|Large|大|Grande|Grand|Grande|Groß
Enorme|Huge|特大|Enorme|Énorme|Enorme|Riesig
Posición|Position|位置|Posição|Position|Posizione|Position
Abajo|Bottom|下|Embaixo|Bas|In basso|Unten
Más alta|Higher|高め|Mais alto|Plus haut|Più in alto|Höher
Arriba|Top|上|Em cima|Haut|In alto|Oben
Fondo|Background|背景|Fundo|Fond|Sfondo|Hintergrund
Borde|Edge|縁取り|Borda|Contour|Bordo|Kontur
Sombra|Shadow|影|Sombra|Ombre|Ombra|Schatten
Contorno|Outline|アウトライン|Contorno|Contour|Contorno|Umriss
Blanco|White|白|Branco|Blanc|Bianco|Weiß
Amarillo|Yellow|黄|Amarelo|Jaune|Giallo|Gelb
Letra en negrita|Bold text|太字|Negrito|Gras|Grassetto|Fett
Formato de imagen|Picture format|画面比率|Formato da imagem|Format de l’image|Formato immagine|Bildformat
Ajustar|Fit|合わせる|Ajustar|Ajuster|Adatta|Anpassen
Rellenar|Fill|塗りつぶす|Preencher|Remplir|Riempi|Füllen
Estirar|Stretch|引き伸ばす|Esticar|Étirer|Allarga|Strecken
Tamaño de las tarjetas|Card size|カードサイズ|Tamanho dos cartões|Taille des cartes|Dimensione schede|Kartengröße
Tamaño del texto|Text size|文字サイズ|Tamanho do texto|Taille du texte|Dimensione testo|Textgröße
Compacto|Compact|コンパクト|Compacto|Compact|Compatto|Kompakt
Cómodo|Comfortable|標準|Confortável|Confortable|Comodo|Komfortabel
Rebote al llegar al final|Bounce at the edge|端でバウンス|Efeito elástico no fim|Rebond en bout de liste|Rimbalzo a fine lista|Federn am Ende
Contenido para adultos|Adult content|成人向けコンテンツ|Conteúdo adulto|Contenu pour adultes|Contenuti per adulti|Inhalte für Erwachsene
Mostrar contenido +18|Show 18+ content|18歳以上向けを表示|Mostrar conteúdo +18|Afficher le contenu 18+|Mostra contenuti 18+|18+-Inhalte anzeigen
Manga y manhwa para adultos en Manga y en la búsqueda. Solo para mayores de 18 años.|Adult manga and manhwa in Manga and in search. Only for people 18 or older.|マンガと検索に成人向けのマンガ・マンファを表示します。18歳以上のみ。|Mangás e manhwas adultos em Mangá e na busca. Só para maiores de 18 anos.|Mangas et manhwas pour adultes dans Manga et la recherche. Réservé aux 18 ans et plus.|Manga e manhwa per adulti in Manga e nella ricerca. Solo per maggiori di 18 anni.|Manga und Manhwa für Erwachsene in Manga und in der Suche. Nur ab 18 Jahren.
¿Tienes 18 años o más?|Are you 18 or older?|18歳以上ですか？|Você tem 18 anos ou mais?|Avez-vous 18 ans ou plus ?|Hai 18 anni o più?|Bist du 18 oder älter?
Se mostrarán manga y manhwa con contenido sexual explícito en Manga y en la búsqueda. Puedes apagarlo cuando quieras.|Manga and manhwa with explicit sexual content will appear in Manga and in search. You can turn it off any time.|性的に露骨なマンガ・マンファがマンガと検索に表示されます。いつでもオフにできます。|Mangás e manhwas com conteúdo sexual explícito aparecerão em Mangá e na busca. Você pode desligar quando quiser.|Des mangas et manhwas au contenu sexuel explicite apparaîtront dans Manga et la recherche. Vous pouvez le désactiver à tout moment.|Manga e manhwa con contenuti sessuali espliciti appariranno in Manga e nella ricerca. Puoi disattivarlo quando vuoi.|Manga und Manhwa mit expliziten sexuellen Inhalten erscheinen in Manga und in der Suche. Du kannst es jederzeit ausschalten.
Tengo 18 años o más|I'm 18 or older|18歳以上です|Tenho 18 anos ou mais|J’ai 18 ans ou plus|Ho 18 anni o più|Ich bin 18 oder älter
Manhwa +18|18+ manhwa|18歳以上向けマンファ|Manhwas +18|Manhwas 18+|Manhwa 18+|Manhwa ab 18
Manga +18|18+ manga|18歳以上向けマンガ|Mangás +18|Mangas 18+|Manga 18+|Manga ab 18
Solo para adultos|Adults only|成人向け|Só para adultos|Réservé aux adultes|Solo per adulti|Nur für Erwachsene
Difuminar los pósteres|Blur posters|ポスターをぼかす|Desfocar pôsteres|Flouter les affiches|Sfoca locandine|Poster verwischen
Difuminar miniaturas de episodios|Blur episode thumbnails|サムネをぼかす|Desfocar miniaturas|Flouter les vignettes|Sfoca miniature|Vorschaubilder verwischen
Ocultar sinopsis de episodios|Hide episode synopses|各話あらすじを隠す|Ocultar sinopses|Masquer les synopsis|Nascondi trame|Inhaltsangaben ausblenden
Restablecer opciones|Reset options|設定をリセット|Redefinir opções|Réinitialiser les options|Ripristina opzioni|Optionen zurücksetzen
Opciones restablecidas|Options reset|リセットしました|Opções redefinidas|Options réinitialisées|Opzioni ripristinate|Optionen zurückgesetzt
Cambiar|Change|変更|Alterar|Changer|Cambia|Ändern
Saltar|Skip|スキップ|Pular|Passer|Salta|Überspringen
Retroceder|Rewind|戻る|Voltar|Reculer|Indietro|Zurück
Avanzar|Forward|進む|Avançar|Avancer|Avanti|Vor
Bloquear controles|Lock controls|操作をロック|Bloquear controles|Verrouiller|Blocca controlli|Steuerung sperren
Desbloquear|Unlock|ロック解除|Desbloquear|Déverrouiller|Sblocca|Entsperren
Luces|Lights|照明|Luzes|Lumières|Luci|Licht
Ambiente|Ambient|アンビエント|Ambiente|Ambiance|Ambiente|Ambiente
Cine|Theater|シアター|Cinema|Cinéma|Cinema|Kino
Cargando|Loading|読み込み中|Carregando|Chargement|Caricamento|Lädt
Nuevo|New|新着|Novo|Nouveau|Nuovo|Neu
Nuevos|New|新着|Novos|Nouveaux|Nuovi|Neu
Doblaje|Dub|吹替|Dublado|Doublage|Doppiaggio|Synchro
Subtitulado|Subbed|字幕|Legendado|Sous-titré|Sottotitolato|Untertitelt
Japonés|Japanese|日本語|Japonês|Japonais|Giapponese|Japanisch
Logros|Achievements|実績|Conquistas|Succès|Traguardi|Erfolge
Tu semana|Your week|今週の記録|Sua semana|Votre semaine|La tua settimana|Deine Woche
Horas|Hours|時間|Horas|Heures|Ore|Stunden
Completados|Completed|視聴済み|Completos|Terminés|Completati|Abgeschlossen
Vistos recientemente|Recently watched|最近見た作品|Vistos recentemente|Vus récemment|Visti di recente|Zuletzt gesehen
En la biblioteca|In library|ライブラリ|Na biblioteca|En bibliothèque|In libreria|In Mediathek
Todo el día|All day|終日|O dia todo|Toute la journée|Tutto il giorno|Ganztägig
Acción|Action|アクション|Ação|Action|Azione|Action
Aventura|Adventure|冒険|Aventura|Aventure|Avventura|Abenteuer
Comedia|Comedy|コメディ|Comédia|Comédie|Commedia|Komödie
Drama|Drama|ドラマ|Drama|Drame|Dramma|Drama
Fantasía|Fantasy|ファンタジー|Fantasia|Fantasy|Fantasy|Fantasy
Romance|Romance|恋愛|Romance|Romance|Romantico|Romantik
Ciencia ficción|Sci-Fi|SF|Ficção científica|Science-fiction|Fantascienza|Science-Fiction
Vida cotidiana|Slice of life|日常|Cotidiano|Tranche de vie|Vita quotidiana|Alltag
Misterio|Mystery|ミステリー|Mistério|Mystère|Mistero|Mystery
Psicológico|Psychological|心理|Psicológico|Psychologique|Psicologico|Psychologisch
Sobrenatural|Supernatural|超自然|Sobrenatural|Surnaturel|Soprannaturale|Übernatürlich
Suspense|Thriller|サスペンス|Suspense|Thriller|Thriller|Thriller
Suspenso|Thriller|サスペンス|Suspense|Thriller|Thriller|Thriller
Terror|Horror|ホラー|Terror|Horreur|Horror|Horror
Deportes|Sports|スポーツ|Esportes|Sport|Sport|Sport
Música|Music|音楽|Música|Musique|Musica|Musik
Chicas mágicas|Magical girls|魔法少女|Garotas mágicas|Magical girls|Ragazze magiche|Magical Girls
Mecha|Mecha|メカ|Mecha|Mecha|Mecha|Mecha
Este episodio no tiene subtítulos en tu idioma|This episode has no subtitles in your language|この回にはあなたの言語の字幕がありません|Este episódio não tem legendas no seu idioma|Pas de sous-titres dans votre langue|Nessun sottotitolo nella tua lingua|Keine Untertitel in deiner Sprache
Este episodio solo tiene subtítulos en inglés|This episode only has English subtitles|この回は英語字幕のみです|Este episódio só tem legendas em inglês|Sous-titres en anglais uniquement|Solo sottotitoli in inglese|Nur englische Untertitel
Este episodio aún no se ha emitido.|This episode hasn't aired yet.|このエピソードはまだ放送されていません。|Este episódio ainda não foi ao ar.|Cet épisode n'a pas encore été diffusé.|Questo episodio non è ancora andato in onda.|Diese Folge wurde noch nicht ausgestrahlt.
Subtítulos en inglés (respaldo)|English subtitles (fallback)|英語字幕（フォールバック）|Legendas em inglês (alternativa)|Sous-titres anglais (secours)|Sottotitoli in inglese (di riserva)|Englische Untertitel (Fallback)
Auto-traduciendo subtítulos…|Auto-translating subtitles…|字幕を自動翻訳中…|Traduzindo legendas automaticamente…|Traduction automatique des sous-titres…|Traduzione automatica dei sottotitoli…|Untertitel werden automatisch übersetzt…
Ahorro de datos|Data saver|データ節約|Economia de dados|Économiseur de données|Risparmio dati|Datensparmodus
Mantiene Auto en 720p o menos|Keeps Auto at 720p or below|自動画質を720p以下に制限|Mantém Auto em 720p ou menos|Limite Auto à 720p maximum|Mantiene Auto a 720p o inferiore|Begrenzt Auto auf maximal 720p
Alta definición|High definition|高画質|Alta definição|Haute définition|Alta definizione|Hohe Auflösung
Estándar|Standard|標準|Padrão|Standard|Standard|Standard
Se ajusta a tu conexión|Adjusts to your connection|通信速度に合わせて調整|Ajusta à sua conexão|S'adapte à votre connexion|Si adatta alla tua connessione|Passt sich deiner Verbindung an
Japonés (Original)|Japanese (Original)|日本語（オリジナル）|Japonês (Original)|Japonais (Original)|Giapponese (Originale)|Japanisch (Original)
Inglés (Dub)|English (Dub)|英語（吹き替え）|Inglês (Dublado)|Anglais (VF/EN)|Inglese (Dub)|Englisch (Dub)
Preparando transmisión…|Preparing stream…|ストリームを準備中…|Preparando transmissão…|Préparation du flux…|Preparazione dello streaming…|Stream wird vorbereitet…
Conectando…|Connecting…|接続中…|Conectando…|Connexion…|Connessione…|Verbinden…
Iniciando reproducción…|Starting playback…|再生を開始中…|Iniciando reprodução…|Démarrage de la lecture…|Avvio della riproduzione…|Wiedergabe wird gestartet…
Inicio|Home|ホーム|Início|Accueil|Home|Start
Explorar|Browse|作品を探す|Explorar|Explorer|Esplora|Entdecken
Novedades|New releases|新着|Novidades|Nouveautés|Novità|Neu
Géneros|Genres|ジャンル|Gêneros|Genres|Generi|Genres
Calendario|Schedule|配信予定|Calendário|Calendrier|Calendario|Kalender
Perfil|Profile|プロフィール|Perfil|Profil|Profilo|Profil
Ajustes|Settings|設定|Configurações|Paramètres|Impostazioni|Einstellungen
Biblioteca|Library|ライブラリ|Biblioteca|Bibliothèque|Libreria|Mediathek
Mis listas|My lists|マイリスト|Minhas listas|Mes listes|Le mie liste|Meine Listen
Buscar|Search|検索|Buscar|Rechercher|Cerca|Suchen
Buscar anime|Search anime|アニメを検索|Buscar anime|Rechercher un anime|Cerca anime|Anime suchen
Encuentra tu próximo anime|Find your next anime|次に見るアニメを探そう|Encontre seu próximo anime|Trouvez votre prochain anime|Trova il tuo prossimo anime|Finde deinen nächsten Anime
Películas|Movies|映画|Filmes|Films|Film|Filme
Comunidad|Community|コミュニティ|Comunidade|Communauté|Community|Community
Notificaciones|Notifications|通知|Notificações|Notifications|Notifiche|Benachrichtigungen
Seguir viendo|Continue watching|続きを見る|Continuar assistindo|Reprendre la lecture|Continua a guardare|Weiterschauen
Anime más visto|Most watched anime|人気のアニメ|Animes mais assistidos|Animes les plus regardés|Anime più visti|Meistgesehene Anime
Últimos episodios|Latest episodes|最新エピソード|Últimos episódios|Derniers épisodes|Ultimi episodi|Neueste Folgen
Estrenos de hoy|Today's releases|本日の配信|Estreias de hoje|Sorties du jour|Uscite di oggi|Heutige Neuerscheinungen
Películas más vistas|Most watched movies|人気の映画|Filmes mais assistidos|Films les plus regardés|Film più visti|Meistgesehene Filme
Explorar por género|Browse by genre|ジャンルで探す|Explorar por gênero|Explorer par genre|Esplora per genere|Nach Genre entdecken
Elige un género|Choose a genre|ジャンルを選択|Escolha um gênero|Choisissez un genre|Scegli un genere|Wähle ein Genre
Elige una tarjeta para explorar sus series y películas.|Choose a card to browse its series and films.|カードを選んでシリーズや映画を探す。|Escolha um cartão para ver séries e filmes.|Choisissez une carte pour découvrir ses séries et ses films.|Scegli una scheda per esplorare serie e film.|Wähle eine Karte, um Serien und Filme zu entdecken.
De la comunidad|From the community|コミュニティから|Da comunidade|De la communauté|Dalla community|Aus der Community
Ver todo|See all|すべて見る|Ver tudo|Tout voir|Vedi tutto|Alle ansehen
Esta semana|This week|今週|Esta semana|Cette semaine|Questa settimana|Diese Woche
Este mes|This month|今月|Este mês|Ce mois-ci|Questo mese|Diesen Monat
De todos los tiempos|All time|全期間|De todos os tempos|Depuis toujours|Di sempre|Aller Zeiten
Hoy|Today|今日|Hoje|Aujourd’hui|Oggi|Heute
Reproducir|Play|再生|Reproduzir|Lire|Riproduci|Abspielen
Pausar|Pause|一時停止|Pausar|Pause|Pausa|Pausieren
Detalles|Details|詳細|Detalhes|Détails|Dettagli|Details
Anterior|Previous|前へ|Anterior|Précédent|Precedente|Zurück
Siguiente|Next|次へ|Próximo|Suivant|Avanti|Weiter
Añadir a mi lista|Add to my list|マイリストに追加|Adicionar à minha lista|Ajouter à ma liste|Aggiungi alla mia lista|Zu meiner Liste hinzufügen
Quitar de mi lista|Remove from my list|マイリストから削除|Remover da minha lista|Retirer de ma liste|Rimuovi dalla mia lista|Aus meiner Liste entfernen
Invitado|Guest|ゲスト|Convidado|Invité|Ospite|Gast
Iniciar sesión|Sign in|ログイン|Entrar|Se connecter|Accedi|Anmelden
Crear cuenta|Create account|アカウント作成|Criar conta|Créer un compte|Crea un account|Konto erstellen
Crea tu perfil|Create your profile|プロフィールを作成|Crie seu perfil|Créez votre profil|Crea il tuo profilo|Erstelle dein Profil
Crea tu perfil de RE:OTAKU|Create your RE:OTAKU profile|RE:OTAKUのプロフィールを作成|Crie seu perfil no RE:OTAKU|Créez votre profil RE:OTAKU|Crea il tuo profilo RE:OTAKU|Erstelle dein RE:OTAKU-Profil
Ahora no|Not now|後で|Agora não|Plus tard|Non ora|Nicht jetzt
Nombre|Name|名前|Nome|Nom|Nome|Name
Tu nombre|Your name|あなたの名前|Seu nome|Votre nom|Il tuo nome|Dein Name
Perfil de invitado|Guest profile|ゲストプロフィール|Perfil de convidado|Profil invité|Profilo ospite|Gastprofil
¿Cómo te llamamos?|What should we call you?|お名前は？|Como devemos chamar você?|Comment vous appeler ?|Come ti chiami?|Wie sollen wir dich nennen?
Así te verán en los comentarios, las salas y Ver en grupo.|This is how you’ll appear in comments, rooms and group viewing.|コメントやルーム、同時視聴に表示されます。|Assim você aparecerá nos comentários, nas salas e nas sessões em grupo.|C’est ainsi que vous apparaissez dans les commentaires, les salons et les sessions en groupe.|Così apparirai nei commenti, nelle stanze e nelle visioni di gruppo.|So erscheinst du in Kommentaren, Räumen und beim gemeinsamen Ansehen.
Reparto|Cast|キャスト|Elenco|Distribution|Cast|Besetzung
Personajes|Characters|キャラクター|Personagens|Personnages|Personaggi|Figuren
Tu foto|Your photo|写真|Sua foto|Votre photo|La tua foto|Dein Foto
Inicial|Initial|イニシャル|Inicial|Initiale|Iniziale|Initiale
Idioma de la app|App language|アプリの言語|Idioma do app|Langue de l’application|Lingua dell’app|App-Sprache
Bienvenida|Welcome|ようこそ|Boas-vindas|Bienvenue|Benvenuto|Willkommen
Pausar el saludo|Pause greeting|あいさつを一時停止|Pausar saudação|Mettre le message en pause|Metti in pausa il saluto|Begrüßung pausieren
Reanudar el saludo|Resume greeting|あいさつを再開|Retomar saudação|Reprendre le message|Riprendi il saluto|Begrüßung fortsetzen
Empezar|Get started|はじめる|Começar|Commencer|Inizia|Los geht’s
Continuar|Continue|続ける|Continuar|Continuer|Continua|Weiter
Atrás|Back|戻る|Voltar|Retour|Indietro|Zurück
Cerrar|Close|閉じる|Fechar|Fermer|Chiudi|Schließen
Idiomas|Languages|言語|Idiomas|Langues|Lingue|Sprachen
Subtítulos|Subtitles|字幕|Legendas|Sous-titres|Sottotitoli|Untertitel
Audio y subtítulos|Audio and subtitles|音声と字幕|Áudio e legendas|Audio et sous-titres|Audio e sottotitoli|Audio und Untertitel
Episodio|Episode|エピソード|Episódio|Épisode|Episodio|Folge
episodios|episodes|話|episódios|épisodes|episodi|Folgen
Episodios|Episodes|エピソード|Episódios|Épisodes|Episodi|Folgen
Episodio anterior|Previous episode|前のエピソード|Episódio anterior|Épisode précédent|Episodio precedente|Vorherige Folge
Episodio siguiente|Next episode|次のエピソード|Próximo episódio|Épisode suivant|Episodio successivo|Nächste Folge
Cargando vídeo|Loading video|動画を読み込み中|Carregando vídeo|Chargement de la vidéo|Caricamento del video|Video wird geladen
Buscando una fuente de vídeo|Finding a video source|動画ソースを検索中|Buscando uma fonte de vídeo|Recherche d’une source vidéo|Ricerca di una sorgente video|Videoquelle wird gesucht
Preparando el vídeo|Preparing video|動画を準備中|Preparando o vídeo|Préparation de la vidéo|Preparazione del video|Video wird vorbereitet
Abriendo una fuente alternativa|Opening another source|別のソースを開いています|Abrindo outra fonte|Ouverture d’une autre source|Apertura di un’altra sorgente|Alternative Quelle wird geöffnet
Preparando el episodio|Preparing the episode|エピソードを準備中|Preparando o episódio|Préparation de l’épisode|Preparazione dell’episodio|Folge wird vorbereitet
No se pudo cargar el vídeo.|Couldn’t load the video.|動画を読み込めませんでした。|Não foi possível carregar o vídeo.|Impossible de charger la vidéo.|Impossibile caricare il video.|Video konnte nicht geladen werden.
No se pudo cargar esta sección.|Couldn’t load this section.|このセクションを読み込めませんでした。|Não foi possível carregar esta seção.|Impossible de charger cette section.|Impossibile caricare questa sezione.|Dieser Bereich konnte nicht geladen werden.
Sin conexión a internet.|You’re offline.|インターネットに接続されていません。|Sem conexão com a internet.|Vous êtes hors ligne.|Nessuna connessione a Internet.|Keine Internetverbindung.
Reintentar|Try again|再試行|Tentar novamente|Réessayer|Riprova|Erneut versuchen
Pantalla completa|Fullscreen|全画面|Tela cheia|Plein écran|Schermo intero|Vollbild
Reproducción|Playback|再生設定|Reprodução|Lecture|Riproduzione|Wiedergabe
Comentarios|Comments|コメント|Comentários|Commentaires|Commenti|Kommentare
Comentarios del episodio|Episode comments|エピソードのコメント|Comentários do episódio|Commentaires de l’épisode|Commenti dell’episodio|Kommentare zur Folge
Clasificación por edad|Age rating|年齢区分|Classificação etária|Classification par âge|Classificazione per età|Altersfreigabe
Sinopsis|Synopsis|あらすじ|Sinopse|Synopsis|Trama|Handlung
Este episodio aún no se ha emitido.|This episode hasn't aired yet.|このエピソードはまだ放送されていません。|Este episódio ainda não foi ao ar.|Cet épisode n'a pas encore été diffusé.|Questo episodio non è ancora andato in onda.|Diese Folge wurde noch nicht ausgestrahlt.
Subtítulos en inglés (respaldo)|English subtitles (fallback)|英語字幕（フォールバック）|Legendas em inglês (alternativa)|Sous-titres anglais (secours)|Sottotitoli in inglese (di riserva)|Englische Untertitel (Fallback)
Auto-traduciendo subtítulos…|Auto-translating subtitles…|字幕を自動翻訳中…|Traduzindo legendas automaticamente…|Traduction automatique des sous-titres…|Traduzione automatica dei sottotitoli…|Untertitel werden automatisch übersetzt…
Ahorro de datos|Data saver|データ節約|Economia de dados|Économiseur de données|Risparmio dati|Datensparmodus
Mantiene Auto en 720p o menos|Keeps Auto at 720p or below|自動画質を720p以下に制限|Mantém Auto em 720p ou menos|Limite Auto à 720p maximum|Mantiene Auto a 720p o inferiore|Begrenzt Auto auf maximal 720p
Alta definición|High definition|高画質|Alta definição|Haute définition|Alta definizione|Hohe Auflösung
Estándar|Standard|標準|Padrão|Standard|Standard|Standard
Se ajusta a tu conexión|Adjusts to your connection|通信速度に合わせて調整|Ajusta à sua conexão|S'adapte à votre connexion|Si adatta alla tua connessione|Passt sich deiner Verbindung an
Japonés (Original)|Japanese (Original)|日本語（オリジナル）|Japonês (Original)|Japonais (Original)|Giapponese (Originale)|Japanisch (Original)
Inglés (Dub)|English (Dub)|英語（吹き替え）|Inglês (Dublado)|Anglais (VF/EN)|Inglese (Dub)|Englisch (Dub)
Preparando transmisión…|Preparing stream…|ストリームを準備中…|Preparando transmissão…|Préparation du flux…|Preparazione dello streaming…|Stream wird vorbereitet…
Conectando…|Connecting…|接続中…|Conectando…|Connexion…|Connessione…|Verbinden…
Iniciando reproducción…|Starting playback…|再生を開始中…|Iniciando reprodução…|Démarrage de la lecture…|Avvio della riproduzione…|Wiedergabe wird gestartet…
Inicio|Home|ホーム|Início|Accueil|Home|Start
Principal|Main|メイン|Principal|Principal|Principale|Hauptquelle
Respaldo|Backup|バックアップ|Reserva|Secours|Backup|Backup
Servidores integrados|Built-in servers|内蔵サーバー|Servidores integrados|Serveurs intégrés|Server integrati|Integrierte Server
Principal · Multi-audio|Main · Multi-audio|メイン · マルチ音声|Principal · Multiáudio|Principal · Multi-audio|Principale · Multi-audio|Hauptquelle · Multi-Audio
Fuente principal directa|Direct primary source|直接メインソース|Fonte principal direta|Source principale directe|Fonte principale diretta|Direkte Hauptquelle
Servidor de respaldo|Backup server|バックアップサーバー|Servidor de reserva|Serveur de secours|Server di backup|Backup-Server
Respaldo de anime (sub/dub)|Anime backup (sub/dub)|アニメバックアップ (字幕/吹替)|Reserva de anime (leg/dub)|Secours anime (VOST/VF)|Backup anime (sub/dub)|Anime-Backup (Sub/Dub)
Anime, Películas y Series · Multi-audio y subtítulos|Anime, Movies & TV Shows · Multi-audio & subtitles|アニメ・映画・TV番組 · マルチ音声と字幕|Animes, Filmes e Séries · Multiáudio e legendas|Anime, Films et Séries · Multi-audio et sous-titres|Anime, Film e Serie TV · Multi-audio e sottotitoli|Anime, Filme & Serien · Multi-Audio & Untertitel
Servidor de respaldo para Anime|Backup server for Anime|アニメ用バックアップサーバー|Servidor de reserva para Animes|Serveur de secours pour Anime|Server di backup per Anime|Backup-Server für Anime
Series y TV|TV Shows|TV番組・ドラマ|Séries e TV|Séries TV|Serie TV|Serien & TV
Series TV|TV Shows|TV番組|Séries de TV|Séries TV|Serie TV|TV-Serien
Buscar películas y anime|Search movies & anime|映画・アニメを検索|Buscar filmes e animes|Rechercher des films et anime|Cerca film e anime|Filme & Anime suchen
Buscar series y anime|Search TV shows & anime|TV番組・アニメを検索|Buscar séries e animes|Rechercher des séries et anime|Cerca serie e anime|Serien & Anime suchen
Buscar anime, películas, series y manga|Search anime, movies, TV & manga|アニメ・映画・TV・マンガを検索|Buscar animes, filmes, séries e mangás|Rechercher anime, films, séries et manga|Cerca anime, film, serie e manga|Anime, Filme, Serien & Manga suchen
Sobre la película|About the movie|この映画について|Sobre o filme|À propos du film|Informazioni sul film|Über den Film
Comentarios de la película|Movie comments|映画のコメント|Comentários do filme|Commentaires du film|Commenti sul film|Filmkommentare
Películas similares|Similar movies|似た映画|Filmes semelhantes|Films similaires|Film simili|Ähnliche Filme
Estrenada|Released|公開済み|Lançado|Sorti|Uscito|Veröffentlicht
Calidad 4K|4K Quality|4K画質|Qualidade 4K|Qualité 4K|Qualità 4K|4K-Qualität
Buscar en 4K|Search 4K movies & shows|4K作品を検索|Buscar em 4K|Rechercher en 4K|Cerca in 4K|In 4K suchen
títulos 4K verificados|verified 4K titles|検証済み4K作品|títulos 4K verificados|titres 4K vérifiés|titoli 4K verificati|verifizierte 4K-Titel
Títulos con una variante real de 2160p verificada.|Titles with a verified real 2160p variant.|実際の2160p再生が確認された作品。|Títulos com variante real de 2160p verificada.|Titres avec une vraie variante 2160p vérifiée.|Titoli con variante reale 2160p verificata.|Titel mit verifizierter echter 2160p-Variante.
Solo titulos con una variante real de 2160p verificada|Only titles with a verified real 2160p variant|実際の2160pが確認された作品のみ|Apenas títulos com variante real 2160p verificada|Uniquement les titres avec variante 2160p vérifiée|Solo titoli con variante 2160p reale verificata|Nur Titel mit verifizierter echter 2160p-Variante
Aún no hay títulos 4K verificados|No verified 4K titles yet|まだ確認済みの4K作品がありません|Ainda não há títulos 4K verificados|Aucun titre 4K vérifié pour l’instant|Nessun titolo 4K verificato ancora|Noch keine verifizierten 4K-Titel
Cuando reproduzcas una película, serie o episodio en 2160p aparecerá aquí automáticamente.|When you play a movie, TV show or episode in 2160p, it will appear here automatically.|2160pで映画・ドラマ・アニメを再生するとここに自動で表示されます。|Quando você reproduzir um filme, série ou episódio em 2160p, ele aparecerá aqui automaticamente.|Lorsque vous lisez un film, une série ou un épisode en 2160p, il apparaîtra ici automatiquement.|Quando riproduci un film, serie o episodio in 2160p apparirà qui automaticamente.|Wenn du einen Film, eine Serie oder Folge in 2160p abspielst, erscheint er hier automatisch.
Explorar películas|Browse movies|映画を見る|Explorar filmes|Explorer les films|Esplora film|Filme entdecken
Explorar anime|Browse anime|アニメを見る|Explorar animes|Explorer les anime|Esplora anime|Anime entdecken
Formato de imagen|Picture|画面サイズ|Formato de imagem|Format d’image|Formato immagine|Bildformat
Ajustar|Fit|合わせる|Ajustar|Ajuster|Adatta|Anpassen
Rellenar|Fill|画面いっぱい|Preencher|Remplir|Riempi|Füllen
Estirar|Stretch|引き伸ばす|Esticar|Étirer|Allunga|Strecken
Amplificar volumen|Sound boost|音量ブースト|Amplificar volume|Amplifier le son|Amplifica volume|Lautstärke anheben
Temporizador|Sleep timer|スリープタイマー|Temporizador|Minuteur|Timer spegnimento|Sleep-Timer
Reproducción automática|Autoplay next episode|次の話を自動再生|Reprodução automática|Lecture automatique|Riproduzione automatica|Nächste Folge automatisch
Guardar fotograma|Save frame|フレームを保存|Salvar quadro|Enregistrer l’image|Salva fotogramma|Bild speichern
Estadísticas técnicas|Stats for nerds|詳細統計|Estatísticas técnicas|Stats pour les nerds|Statistiche tecniche|Statistiken für Nerds
Compartir enlace aquí|Share link at time|現在の時間で共有|Compartir link no ponto|Partager à ce moment|Condividi al minuto|Link ab dieser Stelle teilen
Apariencia|Appearance|見た目|Aparência|Apparence|Aspetto|Aussehen
Sincronización|Timing|タイミング|Sincronização|Synchronisation|Sincronizzazione|Timing
Estilo de subtítulos|Subtitle style|字幕スタイル|Estilo de legendas|Style des sous-titres|Stile sottotitoli|Untertitel-Stil
Pista de audio|Audio track|音声トラック|Faixa de áudio|Piste audio|Traccia audio|Audiospur
Sincronización de audio|Audio sync|音声同期|Sincronização de áudio|Synchronisation audio|Sincronizzazione audio|Audio-Sync
Sincronizando audio|Syncing audio|音声を同期中|Sincronizando áudio|Synchronisation audio|Sincronizzazione audio|Audio wird synchronisiert
Ajusta el audio si el doblaje externo va adelantado o retrasado.|Adjust audio if the external dub is early or late.|外部吹替のズレを調整します。|Ajuste o áudio se a dublagem externa estiver adiantada ou atrasada.|Ajustez l'audio si le doublage externe est en avance ou en retard.|Regola l'audio se il doppiaggio esterno è in anticipo o in ritardo.|Audio anpassen, falls die Synchronisation vor- oder nachläuft.
Audio cambiado a pista nativa|Switched to native dub stream|ネイティブ吹替ストリームに切り替えました|Alternado para o stream nativo de dublagem|Basculé sur le flux de doublage natif|Passato allo stream doppiato nativo|Auf nativen Synchron-Stream umgeschaltet
No se pudo cargar el doblaje externo.|Could not load external dub.|外部吹替を読み込めませんでした。|Não foi possível carregar a dublagem externa.|Impossible de charger le doublage externe.|Impossibile caricare il doppiaggio esterno.|Externe Synchro konnte nicht geladen werden.
No disponible en Español para este episodio|Spanish dub unavailable for this episode|このエピソードのスペイン語吹替はありません|Dublagem em espanhol indisponível para este episódio|Doublage espagnol indisponible pour cet épisode|Doppiaggio spagnolo non disponibile per questo episodio|Spanische Synchronisation für diese Folge nicht verfügbar
Idioma de doblaje|Default dub audio|デフォルト吹替音声|Idioma de dublagem|Langue de doublage|Lingua doppiaggio|Standard-Synchronisation
Contenido en inicio|Home catalog|ホーム表示|Catálogo inicial|Contenu d'accueil|Catalogo iniziale|Startseiten-Katalog
Solo Anime|Anime only|アニメのみ|Somente Anime|Anime uniquement|Solo Anime|Nur Anime
Cine y Series|Movies & Series|映画とドラマ|Filmes e Séries|Films et Séries|Film e Serie|Filme & Serien
Sala compartida en directo|Live shared room|ライブ共有ルーム|Sala compartilhada ao vivo|Salon partagé en direct|Stanza condivisa in diretta|Geteilter Live-Raum
Biblioteca e historial|Library & history|ライブラリと履歴|Biblioteca e histórico|Bibliothèque et historique|Libreria e cronologia|Bibliothek & Verlauf
Anime aleatorio|Random anime|ランダムアニメ|Anime aleatório|Animé aléatoire|Anime casuale|Zufälliger Anime
Buscar películas|Search movies|映画を検索|Buscar filmes|Rechercher des films|Cerca film|Filme suchen
Buscar series|Search TV shows|ドラマを検索|Buscar séries|Rechercher des séries|Cerca serie TV|Serien suchen
Buscar series turcas|Search Turkish series|トルコドラマを検索|Buscar novelas turcas|Rechercher des séries turques|Cerca serie turche|Türkische Serien suchen
Sin subtítulos|Off|オフ|Desativadas|Désactivés|Disattivati|Aus
Subtítulos integrados|Hard subtitles|焼き込み字幕|Legendas integradas|Sous-titres incrustés|Sottotitoli integrati|Fest eingebrannte Untertitel
Subtítulos seleccionables|Soft subtitles|ソフト字幕|Legendas selecionáveis|Sous-titres sélectionnables|Sottotitoli selezionabili|Wählbare Untertitel
Probar subtítulos integrados|Switch to hardsubs|ハードサブを試す|Testar legendas integradas|Essayer les sous-titres incrustés|Prova sottotitoli integrati|Hardsubs testen
Activar subtítulos seleccionables|Switch to soft subtitles|ソフト字幕に戻す|Ativar legendas selecionáveis|Activer les sous-titres sélectionnables|Attiva sottotitoli selezionabili|Zu Soft-Untertiteln wechseln
Subtítulos grabados en la imagen, en inglés. Útil cuando faltan subtítulos.|Burned-in English subtitles. Useful when soft tracks are missing.|映像に焼き込まれた英語字幕です。字幕トラックがない場合に便利です。|Legendas gravadas na imagem em inglês. Útil quando faltam faixas.|Sous-titres anglais incrustés. Utile quand aucune piste n’est disponible.|Sottotitoli in inglese impressi nel video. Utili quando mancano le tracce.|Fest ins Bild eingebrannte englische Untertitel. Nützlich, wenn Soft-Untertitel fehlen.
Horizontal|Horizontal|横並び|Horizontal|Horizontal|Orizzontale|Horizontal
Vertical|Vertical|縦並び|Vertical|Vertical|Verticale|Vertikal
Lista de episodios|Episode list|エピソード一覧|Lista de episódios|Liste des épisodes|Lista episodi|Episodenliste
Información|Info|情報|Informações|Infos|Info|Info
Capítulos|Chapters|チャプター|Capítulos|Chapitres|Capitoli|Kapitel
Desde el inicio|From start|最初から|Do início|Depuis le début|Dall’inizio|Von vorn
Ver serie|View show|作品を見る|Ver série|Voir la série|Vedi serie|Serie ansehen
Ver película|View movie|映画を見る|Ver filme|Voir le film|Vedi film|Film ansehen
Película|Movie|映画|Filme|Film|Film|Film
Cambiar fuente|Switch source|ソースを切り替え|Mudar fonte|Changer de source|Cambia fonte|Quelle wechseln
Créditos|Outro|エンディング|Créditos|Générique|Titoli di coda|Abspann
Más recientes|Newest|新着|Mais recentes|Plus récents|Più recenti|Neueste
Serie · Episodio 1|TV Show · Episode 1|TV番組 · 第1話|Série · Episódio 1|Série · Épisode 1|Serie · Episodio 1|Serie · Folge 1
Episodio|Episode|第|Episódio|Épisode|Episodio|Folge
Películas|Movies|映画|Filmes|Films|Film|Filme
Series|TV Shows|TV番組|Séries|Séries|Serie|Serien
Todos|All|すべて|Todos|Tous|Tutti|Alle
Todas|All|すべて|Todas|Toutes|Tutte|Alle
Buscar episodios|Search episodes|エピソードを検索|Buscar episódios|Rechercher des épisodes|Cerca episodi|Episoden suchen
En directo|Live|配信中|Ao vivo|En direct|Dal vivo|Live
ahora mismo|just now|たった今|agora mesmo|à l’instant|proprio ora|gerade eben
Próxima temporada|Next season|次のシーズン|Próxima temporada|Saison suivante|Prossima stagione|Nächste Staffel
Similares|More like this|似ている作品|Similares|Similaires|Simili|Ähnliche Titel
Orden de visualización|Watch order|視聴順|Ordem para assistir|Ordre de visionnage|Ordine di visione|Schau-Reihenfolge
Orden de la saga|Saga order|サーガ視聴順|Ordem da saga|Ordre de la saga|Ordine della saga|Saga-Reihenfolge
Actual|Current|視聴中|Atual|Actuel|Attuale|Aktuell
Empezar desde #1|Start from #1|#1から再生|Começar do #1|Commencer au #1|Inizia dal #1|Ab #1 starten
Nada encontrado con ese nombre.|Nothing found with that name.|その名前では見つかりませんでした。|Nada encontrado com esse nome.|Rien trouvé avec ce nom.|Nessun risultato con questo nome.|Nichts mit diesem Namen gefunden.
13 películas · Cronológico|13 movies · Chronological|全13作・時系列順|13 filmes · Cronológico|13 films · Chronologique|13 film · Cronologico|13 Filme · Chronologisch
10 películas · Dark Knight · Arkham|10 movies · Dark Knight · Arkham|全10作・ダークナイト・アーカム|10 filmes · Dark Knight · Arkham|10 films · Dark Knight · Arkham|10 film · Dark Knight · Arkham|10 Filme · Dark Knight · Arkham
3 películas · Tony Stark|3 movies · Tony Stark|全3作・トニー・スターク|3 filmes · Tony Stark|3 films · Tony Stark|3 film · Tony Stark|3 Filme · Tony Stark
5 entregas · Clásico + TYBW|5 entries · Classic + TYBW|全5作・旧作＋千年血戦篇|5 títulos · Clássico + TYBW|5 opus · Classique + TYBW|5 titoli · Classico + TYBW|5 Teile · Klassiker + TYBW
10 películas · Raimi · MCU · Verse|10 movies · Raimi · MCU · Verse|全10作・ライミ・MCU・バース|10 filmes · Raimi · MCU · Verse|10 films · Raimi · MCU · Verse|10 film · Raimi · MCU · Verse|10 Filme · Raimi · MCU · Verse
8 películas · Justice League|8 movies · Justice League|全8作・ジャスティス・リーグ|8 filmes · Liga da Justiça|8 films · Justice League|8 film · Justice League|8 Filme · Justice League
8 títulos · Cronológico|8 titles · Chronological|全8作・時系列順|8 títulos · Cronológico|8 titres · Chronologique|8 titoli · Cronologico|8 Titel · Chronologisch
7 arcos · Orden exacto|7 arcs · Exact order|全7章・完全視聴順|7 arcos · Ordem exata|7 arcs · Ordre exact|7 archi · Ordine esatto|7 Arcs · Genaue Reihenfolge
5 arcos · Kimetsu no Yaiba|5 arcs · Kimetsu no Yaiba|全5章・鬼滅の刃|5 arcos · Kimetsu no Yaiba|5 arcs · Kimetsu no Yaiba|5 archi · Kimetsu no Yaiba|5 Arcs · Kimetsu no Yaiba
3 entregas · Orden exacto|3 entries · Exact order|全3作・完全視聴順|3 títulos · Ordem exata|3 opus · Ordre exact|3 titoli · Ordine esatto|3 Teile · Genaue Reihenfolge
4 entregas · DB · Z · Super|4 entries · DB · Z · Super|全4作・DB・Z・超|4 títulos · DB · Z · Super|4 opus · DB · Z · Super|4 titoli · DB · Z · Super|4 Teile · DB · Z · Super
2 series · Naruto + Shippuden|2 series · Naruto + Shippuden|全2作・ナルト＋疾風伝|2 séries · Naruto + Shippuden|2 séries · Naruto + Shippuden|2 serie · Naruto + Shippuden|2 Serien · Naruto + Shippuden
7 temporadas · U.A.|7 seasons · U.A.|全7期・雄英高校|7 temporadas · U.A.|7 saisons · U.A.|7 stagioni · U.A.|7 Staffeln · U.A.
4 películas · Capítulos 1–4|4 movies · Chapters 1–4|全4作・第1〜4章|4 filmes · Capítulos 1–4|4 films · Chapitres 1–4|4 film · Capitoli 1–4|4 Filme · Kapitel 1–4
10 películas · Cronológico|10 movies · Chronological|全10作・時系列順|10 filmes · Cronológico|10 films · Chronologique|10 film · Cronologico|10 Filme · Chronologisch
7 películas · Ethan Hunt|7 movies · Ethan Hunt|全7作・イーサン・ハント|7 filmes · Ethan Hunt|7 films · Ethan Hunt|7 film · Ethan Hunt|7 Filme · Ethan Hunt
6 películas · Isla Nublar|6 movies · Isla Nublar|全6作・イスラ・ヌブラル|6 filmes · Ilha Nublar|6 films · Isla Nublar|6 film · Isla Nublar|6 Filme · Isla Nublar
5 películas · Jack Sparrow|5 movies · Jack Sparrow|全5作・ジャック・スパロウ|5 filmes · Jack Sparrow|5 films · Jack Sparrow|5 film · Jack Sparrow|5 Filme · Jack Sparrow
10 clásicos esenciales|10 essential classics|必見の名作10選|10 clássicos essenciais|10 classiques essentiels|10 classici essenziali|10 zeitlose Klassiker
6 películas · Tierra Media|6 movies · Middle-earth|全6作・中つ国|6 filmes · Terra-média|6 films · Terre du Milieu|6 film · Terra di Mezzo|6 Filme · Mittelerde
8 películas · Hogwarts|8 movies · Hogwarts|全8作・ホグワーツ|8 filmes · Hogwarts|8 films · Poudlard|8 film · Hogwarts|8 Filme · Hogwarts
7 obras maestras|7 masterpieces|名作7選|7 obras-primas|7 chefs-d’œuvre|7 capolavori|7 Meisterwerke
Sagas|Sagas|サーガ|Sagas|Sagas|Saghe|Sagas
Sin censura|Uncensored|無修正|Sem censura|Non censuré|Senza censura|Unzensiert
Mi perfil|My profile|マイプロフィール|Meu perfil|Mon profil|Il mio profilo|Mein Profil
Sesión cerrada|Signed out|サインアウトしました|Sessão encerrada|Déconnecté|Disconnesso|Abgemeldet
Japonés con subtítulos|Japanese with subtitles|日本語（字幕付き）|Japonês com legendas|Japonais sous-titré|Giapponese con sottotitoli|Japanisch mit Untertiteln
Doblaje en inglés|English dub|英語吹き替え|Dublagem em inglês|Doublage anglais|Doppiaggio inglese|Englische Synchronisation
Idioma guardado|Language saved|言語を保存しました|Idioma salvo|Langue enregistrée|Lingua salvata|Sprache gespeichert
¿Qué anime te gustaría ver en RE:OTAKU? Lo leemos todo.|Which anime would you like to see on RE:OTAKU? We read every request.|RE:OTAKUで見たいアニメは何ですか？すべて目を通しています。|Qual anime você gostaria de ver no RE:OTAKU? Lemos tudo.|Quel anime aimeriez-vous voir sur RE:OTAKU ? Nous lisons tout.|Quale anime vorresti vedere su RE:OTAKU? Leggiamo tutto.|Welchen Anime möchtest du auf RE:OTAKU sehen? Wir lesen alles.
Cuéntanos qué ha fallado. Lo revisamos lo antes posible.|Tell us what went wrong. We will look into it as soon as possible.|何がうまくいかなかったか教えてください。できるだけ早く確認します。|Conte-nos o que falhou. Vamos verificar o quanto antes.|Dites-nous ce qui n’a pas fonctionné. Nous vérifions au plus vite.|Raccontaci cosa non ha funzionato. Controlliamo il prima possibile.|Sag uns, was schiefgelaufen ist. Wir prüfen es so schnell wie möglich.
Cuéntanos qué ha fallado en esta página. Lo revisamos lo antes posible.|Tell us what went wrong on this page. We will look into it as soon as possible.|このページで起きた不具合を教えてください。できるだけ早く確認します。|Conte-nos o que falhou nesta página. Vamos verificar o quanto antes.|Dites-nous ce qui n’a pas fonctionné sur cette page. Nous vérifions au plus vite.|Raccontaci cosa non ha funzionato in questa pagina. Controlliamo il prima possibile.|Sag uns, was auf dieser Seite schiefgelaufen ist. Wir prüfen es so schnell wie möglich.
Título del anime y, si quieres, por qué|Anime title and, if you want, why|アニメのタイトルと理由（任意）|Título do anime e, se quiser, o motivo|Titre de l’anime et, si vous voulez, pourquoi|Titolo dell’anime e, se vuoi, perché|Anime-Titel und, wenn du möchtest, warum
Por ejemplo: los subtítulos van desfasados en el episodio 3|For example: subtitles are out of sync on episode 3|例：第3話で字幕がずれています|Por exemplo: as legendas estão fora de sincronia no episódio 3|Par exemple : les sous-titres sont décalés à l’épisode 3|Per esempio: i sottotitoli sono fuori sincrono nell’episodio 3|Zum Beispiel: Untertitel sind in Folge 3 asynchron
Enviar petición|Send request|リクエストを送信|Enviar pedido|Envoyer la demande|Invia richiesta|Anfrage senden
Enviar informe|Send report|報告を送信|Enviar relatório|Envoyer le rapport|Invia segnalazione|Bericht senden
Petición enviada. ¡Gracias!|Request sent. Thank you!|リクエストを送信しました。ありがとうございます！|Pedido enviado. Obrigado!|Demande envoyée. Merci !|Richiesta inviata. Grazie!|Anfrage gesendet. Danke!
Informe enviado. ¡Gracias!|Report sent. Thank you!|報告を送信しました。ありがとうございます！|Relatório enviado. Obrigado!|Rapport envoyé. Merci !|Segnalazione inviata. Grazie!|Bericht gesendet. Danke!
No se pudo enviar. Inténtalo de nuevo.|Could not send. Please try again.|送信できませんでした。もう一度お試しください。|Não foi possível enviar. Tente novamente.|Envoi impossible. Veuillez réessayer.|Invio non riuscito. Riprova.|Konnte nicht gesendet werden. Bitte erneut versuchen.
Saltar créditos|Skip credits|エンディングをスキップ|Pular créditos|Passer le générique|Salta titoli di coda|Abspann überspringen
Créditos saltados|Credits skipped|エンディングをスキップしました|Créditos pulados|Générique passé|Titoli di coda saltati|Abspann übersprungen
Activar subtítulos|Turn on subtitles|字幕をオンにする|Ativar legendas|Activer les sous-titres|Attiva sottotitoli|Untertitel aktivieren
No se pudieron cargar los subtítulos|Could not load subtitles|字幕を読み込めませんでした|Não foi possível carregar as legendas|Impossible de charger les sous-titres|Impossibile caricare i sottotitoli|Untertitel konnten nicht geladen werden
Al final del episodio|At end of episode|エピソード終了時|No fim do episódio|À la fin de l’épisode|Alla fine dell’episodio|Am Ende der Folge
Se detendrá al final del episodio|Will stop at the end of the episode|このエピソードの終了時に停止します|Vai parar no fim do episódio|S’arrêtera à la fin de l’épisode|Si fermerà alla fine dell’episodio|Stoppt am Ende der Folge
Temporizador desactivado|Sleep timer off|スリープタイマーオフ|Temporizador desativado|Minuteur désactivé|Timer disattivato|Timer aus
Temporizador: reproducción detenida|Timer: playback stopped|タイマー：再生を停止しました|Temporizador: reprodução parada|Minuteur : lecture arrêtée|Timer: riproduzione interrotta|Timer: Wiedergabe gestoppt
Temporizador: reproducción en pausa|Timer: playback paused|タイマー：再生を一時停止しました|Temporizador: reprodução pausada|Minuteur : lecture en pause|Timer: riproduzione in pausa|Timer: Wiedergabe pausiert
Volviendo al audio principal|Switching back to main audio|メイン音声に戻しています|Voltando para o áudio principal|Retour à l’audio principal|Ritorno all’audio principale|Zurück zur Haupttonspur
Pantalla completa no disponible.|Fullscreen is not available.|全画面表示は利用できません。|Tela cheia indisponível.|Plein écran indisponible.|Schermo intero non disponibile.|Vollbild nicht verfügbar.
Salir de pantalla completa|Exit fullscreen|全画面を終了|Sair da tela cheia|Quitter le plein écran|Esci da schermo intero|Vollbild beenden
Capítulos del episodio|Episode chapters|チャプター|Capítulos do episódio|Chapitres de l’épisode|Capitoli dell’episodio|Folgenkapitel
Si los subtítulos llegan tarde, usa −; si se adelantan, +. Se guarda para este episodio.|If subtitles are late, use −; if early, +. Saved for this episode.|字幕が遅い場合は −、早い場合は + を使用。このエピソードに保存されます。|Se as legendas atrasarem, use −; se adiantarem, +. Salvo para este episódio.|Si les sous-titres sont en retard, utilisez − ; en avance, +. Enregistré pour cet épisode.|Se i sottotitoli sono in ritardo, usa −; in anticipo, +. Salvato per questo episodio.|Wenn Untertitel zu spät sind, − nutzen; wenn zu früh, +. Für diese Folge gespeichert.
No se pudo guardar.|Could not save.|保存できませんでした。|Não foi possível salvar.|Impossible d’enregistrer.|Impossibile salvare.|Speichern fehlgeschlagen.
Escríbenos desde Ajustes → Ayuda|Contact us via Settings → Help|設定 → ヘルプからお問い合わせください|Escreva para nós em Configurações → Ajuda|Écrivez-nous via Paramètres → Aide|Scrivici da Impostazioni → Aiuto|Schreib uns unter Einstellungen → Hilfe
Cast solo disponible en la app de Android|Cast is only available in the Android app|キャストはAndroidアプリでのみ利用可能です|Cast disponível apenas no app Android|Cast disponible uniquement sur l’appli Android|Cast disponibile solo nell’app Android|Cast nur in der Android-App verfügbar
Este dispositivo no permite amplificar el volumen|This device does not support volume boost|この端末では音量ブーストに対応していません|Este dispositivo não suporta aumento de volume|Cet appareil ne prend pas en charge l’amplification|Questo dispositivo non supporta l’amplificazione|Dieses Gerät unterstützt keinen Lautstärke-Boost
Este episodio no tiene subtítulos en español|This episode has no Spanish subtitles|このエピソードにはスペイン語字幕がありません|Este episódio não tem legendas em espanhol|Cet épisode n’a pas de sous-titres espagnols|Questo episodio non ha sottotitoli in spagnolo|Diese Folge hat keine spanischen Untertitel
El subtítulo no trae líneas|Subtitle file is empty|字幕データが空です|O arquivo de legenda está vazio|Le fichier de sous-titres est vide|Il file dei sottotitoli è vuoto|Untertiteldatei ist leer
Los subtítulos externos no responden|External subtitles are not responding|外部字幕サーバーが応答しません|As legendas externas não respondem|Les sous-titres externes ne répondent pas|I sottotitoli esterni non rispondono|Externe Untertitel reagieren nicht
Manhwa|Manhwa|マンファ|Manhwa|Manhwa|Manhwa|Manhwa
Manhua|Manhua|マンファ（中国漫画）|Manhua|Manhua|Manhua|Manhua
Gestos del reproductor|Player gestures|プレーヤーのジェスチャー|Gestos do player|Gestes du lecteur|Gesti del player|Player-Gesten
Imagen en imagen automático (PiP)|Automatic picture-in-picture (PiP)|自動ピクチャーインピクチャー（PiP）|Picture-in-Picture automático (PiP)|Image dans l’image auto (PiP)|Picture-in-Picture automatico (PiP)|Automatisches Bild-im-Bild (PiP)
Saltar intros y outros automáticamente|Auto-skip intros and outros|イントロ・アウトロを自動スキップ|Pular aberturas e encerramentos automaticamente|Passer automatiquement intros et outros|Salta automaticamente intro e outro|Intros und Outros automatisch überspringen
La app y sus subtítulos usan este idioma.|The app and its subtitles use this language.|アプリと字幕にこの言語を使用します。|O app e as legendas usam este idioma.|L’application et ses sous-titres utilisent cette langue.|L’app e i sottotitoli usano questa lingua.|App und Untertitel verwenden diese Sprache.
Shaders e imagen|Shaders & picture|シェーダーと画質|Shaders e imagem|Shaders et image|Shader e immagine|Shader & Bild
Extensiones y fuentes|Extensions & sources|拡張機能とソース|Extensões e fontes|Extensions et sources|Estensioni e fonti|Erweiterungen & Quellen
Sincronización (AniList · MAL · SIMKL)|Sync (AniList · MAL · SIMKL)|同期（AniList・MAL・SIMKL）|Sincronização (AniList · MAL · SIMKL)|Synchronisation (AniList · MAL · SIMKL)|Sincronizzazione (AniList · MAL · SIMKL)|Synchronisierung (AniList · MAL · SIMKL)
Enviar mis cambios|Push my changes|自分の変更を送信|Enviar minhas alterações|Envoyer mes modifications|Invia le mie modifiche|Meine Änderungen senden
Traer sus cambios|Pull remote changes|リモートの変更を取得|Trazer alterações|Récupérer les modifications|Scarica modifiche|Änderungen abrufen
Reglas de sincronización|Sync rules|同期ルール|Regras de sincronização|Règles de synchronisation|Regole di sincronizzazione|Synchronisierungsregeln
Actividad reciente|Recent activity|最近のアクティビティ|Atividade recente|Activité récente|Attività recente|Letzte Aktivitäten
Más series turcas|More Turkish series|その他のトルコドラマ|Mais séries turcas|Plus de séries turques|Altre serie turche|Mehr türkische Serien
Destacado|Featured|注目|Destaque|À la une|In evidenza|Empfohlen
Explorar todo|Explore all|すべて見る|Explorar tudo|Tout explorer|Esplora tutto|Alles entdecken
Siguiente episodio|Next episode|次のエピソード|Próximo episódio|Épisode suivant|Prossimo episodio|Nächste Folge
Continuar episodio|Resume episode|エピソードを再開|Continuar episódio|Reprendre l’épisode|Riprendi episodio|Folge fortsetzen
Ver en grupo|Watch together|みんなで観る|Assistir em grupo|Regarder ensemble|Guarda in gruppo|Gemeinsam schauen
Novedades de temporada|Seasonal releases|今期の新作|Novidades da temporada|Nouveautés de la saison|Novità di stagione|Saison-Neuheiten
Estrenos de temporada|Seasonal premieres|今期のプレミア|Estreias da temporada|Premières de la saison|Prime della stagione|Saisonpremieren
Para maratonear el fin de semana|Weekend binge picks|週末一気見おすすめ|Para maratonar no fim de semana|À dévorer ce week-end|Da fare maratona nel weekend|Perfekt fürs Wochenende
Oscuro|Dark|ダーク|Escuro|Sombre|Scuro|Dunkel
Claro|Light|ライト|Claro|Clair|Chiaro|Hell
Inicia sesión o crea cuenta|Sign in or create account|ログインまたはアカウント作成|Entre ou crie uma conta|Connectez-vous ou créez un compte|Accedi o crea un account|Anmelden oder Konto erstellen
Português (Brasil) Dub|Portuguese (Brazil) Dub|ポルトガル語（ブラジル）吹替|Português (Brasil) Dublado|Doublage portugais (Brésil)|Doppiaggio portoghese (Brasile)|Portugiesisch (Brasilien) Dub
Doblaje al portugués de Brasil (Dublado) integrado como pista de audio extra en el reproductor de anime.|Brazilian Portuguese dub built in as an extra audio track in the anime player.|ブラジルポルトガル語吹替をアニメプレーヤーの追加音声トラックとして内蔵。|Dublagem em português do Brasil integrada como faixa de áudio extra no player de anime.|Doublage portugais brésilien intégré comme piste audio supplémentaire dans le lecteur.|Doppiaggio portoghese brasiliano integrato come traccia audio extra nel player anime.|Brasilianisch-portugiesische Synchro als zusätzliche Tonspur im Anime-Player integriert.
Doblaje en Portugués (Brasil) activado|Portuguese (Brazil) dub enabled|ポルトガル語（ブラジル）吹替オン|Dublagem em Português (Brasil) ativada|Doublage portugais (Brésil) activé|Doppiaggio portoghese (Brasile) attivato|Portugiesische (Brasilien) Synchro aktiviert
Doblaje en Portugués (Brasil) desactivado|Portuguese (Brazil) dub disabled|ポルトガル語（ブラジル）吹替オフ|Dublagem em Português (Brasil) desativada|Doublage portugais (Brésil) désactivé|Doppiaggio portoghese (Brasile) disattivato|Portugiesische (Brasilien) Synchro deaktiviert
Título aleatorio|Random title|ランダムな作品|Título aleatório|Titre aléatoire|Titolo casuale|Zufälliger Titel
Pedir un título|Request a title|作品をリクエスト|Pedir um título|Demander un titre|Richiedi un titolo|Titel anfragen
Anime, cine y series en 4K/HD|Anime, movies and series in 4K/HD|アニメ・映画・ドラマを4K/HDで|Anime, filmes e séries em 4K/HD|Anime, films et séries en 4K/HD|Anime, film e serie in 4K/HD|Anime, Filme und Serien in 4K/HD
Personaliza tu perfil en RE:OTAKU|Customize your profile on RE:OTAKU|RE:OTAKUでプロフィールをカスタマイズ|Personalize seu perfil no RE:OTAKU|Personnalisez votre profil sur RE:OTAKU|Personalizza il tuo profilo su RE:OTAKU|Passe dein Profil auf RE:OTAKU an
Inglés (Original)|English (Original)|英語（オリジナル）|Inglês (Original)|Anglais (Original)|Inglese (Originale)|Englisch (Original)
Japonés (Sub)|Japanese (Sub)|日本語（字幕）|Japonês (Legendado)|Japonais (VOSTFR)|Giapponese (Sub)|Japanisch (UT)
Serie turca|Turkish series|トルコドラマ|Série turca|Série turque|Serie turca|Türkische Serie
Subtítulos automáticos|Automatic subtitles|自動字幕|Legendas automáticas|Sous-titres automatiques|Sottotitoli automatici|Automatische Untertitel
Idioma de los capítulos|Chapter language|チャプターの言語|Idioma dos capítulos|Langue des chapitres|Lingua dei capitoli|Kapitelsprache
Fotograma guardado|Frame saved|フレームを保存しました|Quadro salvo|Image enregistrée|Fotogramma salvato|Bild gespeichert`.split("\n").map((line) => {
    const row = line.split("|");
    return [row[0], row];
  }));
  const catalogRows = `Buscar anime…|Search anime…
Género|Genre
Formato|Format
Periodo|Period|When|WHEN
Orden|Sort by
Más vistos|Most watched
Puntuación MAL|MAL score
Todos los géneros|All genres
Todos los formatos|All formats
Series y TV|TV shows
Series TV|TV shows
Película|Movie
Sobre la película|About the movie
Comentarios de la película|Movie comments
Principal|Main
Respaldo|Backup
Servidores integrados|Built-in servers
Principal · Multi-audio|Main · Multi-audio
Fuente principal directa|Direct primary source
Servidor de respaldo|Backup server
Respaldo de anime (sub/dub)|Anime backup (sub/dub)
Anime, Películas y Series · Multi-audio y subtítulos|Anime, Movies & TV Shows · Multi-audio & subtitles
Servidor de respaldo para Anime|Backup server for Anime
Buscar películas y anime|Search movies & anime
Buscar series y anime|Search TV shows & anime
Fuente|Source
Todo|All
Películas más vistas|Most watched movies
Películas populares para disfrutar esta noche|Popular movies to enjoy tonight
Series populares y nuevos estrenos|Popular TV shows & new releases
Solo titulos con una variante real de 2160p verificada|Only titles with a verified real 2160p variant
Series de TV|TV series
Series web|Web series
Especiales|Specials
Hoy|Today
Esta semana|This week
Este mes|This month
De todos los tiempos|All time
Acción|Action
Aventura|Adventure
Comedia|Comedy
Fantasía|Fantasy
Ciencia ficción|Sci-Fi
Vida cotidiana|Slice of Life
Misterio|Mystery
Psicológico|Psychological
Sobrenatural|Supernatural
Suspenso|Thriller
Terror|Horror
Deportes|Sports
Música|Music
Chicas mágicas|Magical Girls|Mahou Shoujo|Mahō shōjo
Escolar|School
Superpoderes|Superpowers|Super Power
Artes marciales|Martial Arts
Magia|Magic
Histórico|Historical
Militar|Military
Demonios|Demons
Vampiros|Vampire
Espacio|Space
Videojuegos|Video Games
Policía|Police
Parodia|Parody
Animales|Animals
Coches|Cars
Infantil|Kids
Temas|Themes
Tema|Theme
Temas y estados de ánimo|Themes & moods
Público|Audience
Dieciocho géneros|Eighteen genres
Ir a otro género|Switch genre
Género no encontrado|Genre not found
Vuelve al índice de géneros.|Go back to all genres.
Populares|Popular|Most popular
Mejor valorados|Top rated|Highest rated
Recientes|Newest
En emisión|Airing
Tendencias de hoy|Trending today
Lo que se empezó a ver en las últimas 24 horas|What people started watching in the last 24 hours
Nuevas recomendaciones|New recommendations
Títulos poco conocidos y bien valorados, elegidos según tus gustos|Underrated titles picked for you
Según tus preferencias|Based on your preferences
Series nuevas en emisión|New shows now airing
Joyas ocultas|Hidden gems
Las favoritas de quienes las descubrieron|Favorites of the people who found them
Doblaje en inglés|English dub
Episodios con doblaje en inglés|Episodes with English dubbing
Series cortas|Short & sweet
Doce episodios o menos: termínala este fin de semana|Twelve episodes or fewer — finish it this weekend
Clásicos de siempre|Timeless classics
Series que vale la pena ver al menos una vez|Shows worth watching at least once
Clasificación|Ranking
Clasificación completa|Full ranking
No hay resultados|No results
Prueba con otro género o formato.|Try another genre or format.
Eso es todo|That's everything
No hay más títulos con estos filtros.|No more titles match these filters.
Mejor puntuación MAL|Top MAL scores
Ordenado por puntuación de MyAnimeList|Ranked by MyAnimeList score
Páginas|Pages|Chart pages
Anterior|Previous|Prev
Siguiente|Next
Descubre las series más vistas en RE:OTAKU.|Discover the most watched shows on RE:OTAKU.
Listas seleccionadas a mano que van más allá de los géneros|Handpicked lists beyond genres
Ordenado por|Sorted by
Tendencias del momento|Trending now
Aún no hay anime aquí.|No anime here yet.
Drama|Drama
Romance|Romance
Mecha|Mecha
Ecchi|Ecchi
Reencarnación|Reincarnation
Chicas adorables|Cute Girls
Harén|Harem
Harén inverso|Reverse Harem
Viajes en el tiempo|Time Travel
Venganza|Revenge
Supervivencia|Survival
Tragedia|Tragedy
Madurez|Coming of Age
Familia elegida|Found Family
Ninjas|Ninja
Samuráis|Samurai
Ciberpunk|Cyberpunk
Postapocalíptico|Post-Apocalyptic
Ídolos|Idols
Trabajo|Workplace
Cocina|Cooking
Detectives|Detectives
Antihéroes|Antiheroes
Protagonista femenina|Female Protagonist
Triángulo amoroso|Love Triangle
Cultura otaku|Otaku Culture
Puramente sangriento|Gore
Infravaloradas|Underrated
Series geniales que poca gente ha descubierto|Brilliant shows too few people found
Obras maestras|Masterpieces
Nota de 85 o más|Rated 85 or higher
Poco público, notas altísimas|Small audiences, exceptionally high ratings
Joyas de una temporada|One-season gems
Doce episodios, de principio a fin|Twelve episodes, start to finish
Viajes largos|Long journeys
Más de 100 episodios para perderte|100+ episodes to live in
Cortometrajes|Short films
Menos de una hora y merece cada minuto|Under an hour, worth every minute
Boys’ love|Boys' Love
Girls’ love|Girls' Love
Batalla campal|Battle royale
Clásicos|Classics
Ránking|Ranking
En vivo|Live
No se pudo cargar|Could not load
Series|Shows
Lo más visto en|Most watched in
Todos|All
No coincide ningún título|No titles match
Sin coincidencias|No matches
Prueba otro género o periodo.|Try another genre or time range.
Especial|Special
Con doblaje|Dubbed
Top por reproducciones|Ranked by plays
Shaders e imagen|Shaders & picture
Extensiones y fuentes|Extensions & sources
Sincronización (AniList · MAL · SIMKL)|Sync Hub (AniList · MAL · SIMKL)
Enviar mis cambios|Send my changes
Traer sus cambios|Get their changes
Reglas de sincronización|Sync rules
Actividad reciente|Recent activity
Más series turcas|More Turkish dramas
Destacado|Featured
Ver ahora|Watch now
Ver todo|See all
Explorar todo|Explore all
Shaders de vídeo en tiempo real|Real-time video shaders
Shaders y calidad de imagen|Video shaders & picture
Mejora la nitidez del anime, contraste HDR, negros OLED o tono cinematográfico en directo sobre el reproductor.|Enhance anime sharpness, HDR contrast, OLED true black, or cinema grade live on the player.
Cristal líquido e interfaz|Liquid glass & interface
Desenfoque de cristal|Liquid glass blur
Línea RGB reactiva en la barra|Reactive RGB navigation rim
Reflejo prismático al desplazarte o deslizar, estilo RE:OTAKU.|Prismatic light rim while scrolling or swiping, RE:OTAKU-style.
Nitidez (Anime4K)|Sharpness (Anime4K)
Contraste|Contrast
Saturación|Saturation
Brillo|Brightness
Brillo del vídeo|Video brightness
Desconectado|Disconnected
Conectar|Connect
opcional|optional
Temperatura|Color warmth
Viñeta cine|Cinema vignette
Sin filtros|No filters
Líneas nítidas y color vivo|Crisp anime lines & vivid color
Alto rango dinámico y contraste|High dynamic contrast & pop
Negros profundos sin velo gris|Deep OLED blacks, zero haze
Tono cálido cinematográfico|Warm 35mm film grade
Menos luz azul para la noche|Lower blue light for night viewing
Fósforo clásico con scanlines|Classic CRT phosphor & scanlines
Añadir series al empezar a verlas|Add shows I start watching
Contar episodio como visto al|Count an episode as watched at
Marcar como completado tras el último episodio|Mark completed after the last episode
Enviar puntuaciones|Send scores
Enviar fechas de inicio y fin|Send start and finish dates
Entradas privadas|Private entries
Mostrar aviso al sincronizar un episodio|Show a notice when an episode is synced
Aún no hay actividad de sincronización.|No sync activity yet.
Listo para conectar|Ready to connect
Sin conectar|Not connected
Gestionar|Manage
Editar|Edit
Añadir fuente HLS / M3U8 personalizada|Add custom HLS / M3U8 stream source
Nombre (ej. Mi servidor)|Name (e.g. My server)
Guardar fuente|Save source
Respaldo rápido de Anime (SUB/DUB + VTT)|Fast Anime backup (SUB/DUB + VTT)
Mis fuentes personalizadas|My custom sources
títulos sincronizados|titles synced
Añadido a favoritos|Added to favorites
Quitado de favoritos|Removed from favorites`.split("\n").map(row => row.split("|"));
  const catalogLabels = new Map(catalogRows.flatMap(row => row.map(label => [label.toLowerCase(), row])));
  function catalogLabel(text, code) {
    const row = catalogLabels.get(text.toLowerCase());
    if (row) return row[code === "en" ? 1 : 0];
    const genre = /^(?:Explorar|Browse) (.+)$/i.exec(text);
    if (genre && catalogLabels.has(genre[1].toLowerCase())) {
      const name = catalogLabel(genre[1], code);
      return code === "en" ? "Browse " + name : "Explorar " + name.toLocaleLowerCase("es");
    }
    const themes = /^Boys['’] love, girls['’] love, isekai, iyashikei (?:and|y) (\d+) (?:more|más)$/i.exec(text);
    if (themes) return `Boys’ love, girls’ love, isekai, iyashikei ${code === "en" ? "and " + themes[1] + " more" : "y " + themes[1] + " más"}`;
    const scorePage = /^Página (\d+) de (\d+) · ordenado por puntuación de MyAnimeList$/.exec(text);
    if (scorePage && code === "en") return `Page ${scorePage[1]} of ${scorePage[2]} · ranked by MyAnimeList score`;
    const page = /^(?:Page|Página) (\d+) · (?:ranked by plays on RE:OTAKU|según reproducciones en RE:OTAKU)$/.exec(text);
    if (page) return code === "en" ? `Page ${page[1]} · ranked by plays on RE:OTAKU` : `Página ${page[1]} · según reproducciones en RE:OTAKU`;
    return null;
  }

  // Extended native localization dictionary for Korean (ko), Turkish (tr), and Hindi (hi)
  const EXT_LOC = new Map([
    ["Inicio", { ko: "홈", tr: "Ana Sayfa", hi: "होम" }],
    ["Explorar", { ko: "탐색", tr: "Keşfet", hi: "खोजें" }],
    ["Novedades", { ko: "신작", tr: "Yeni", hi: "नया" }],
    ["Biblioteca", { ko: "라이브러리", tr: "Kütüphane", hi: "लाइब्रेरी" }],
    ["Comunidad", { ko: "커뮤니티", tr: "Topluluk", hi: "समुदाय" }],
    ["Buscar", { ko: "검색", tr: "Ara", hi: "खोजें" }],
    ["Todo", { ko: "전체", tr: "Tümü", hi: "सभी" }],
    ["Todos", { ko: "전체", tr: "Tümü", hi: "सभी" }],
    ["Anime", { ko: "애니메이션", tr: "Anime", hi: "एनीमे" }],
    ["Películas", { ko: "영화", tr: "Filmler", hi: "फ़िल्में" }],
    ["Película", { ko: "영화", tr: "Film", hi: "फ़िल्म" }],
    ["Series y TV", { ko: "TV 시리즈", tr: "Diziler & TV", hi: "टीवी शो" }],
    ["Series TV", { ko: "TV 시리즈", tr: "Diziler", hi: "टीवी शो" }],
    ["Series", { ko: "시리즈", tr: "Diziler", hi: "सीरीज़" }],
    ["Series turcas", { ko: "터키 드라마", tr: "Türk Dizileri", hi: "तुर्की शो और फ़िल्में" }],
    ["Turco", { ko: "터키어", tr: "Türkçe", hi: "तुर्की" }],
    ["Coreano", { ko: "한국어", tr: "Korece", hi: "कोरियाई" }],
    ["Manga", { ko: "만화", tr: "Manga", hi: "मांगा" }],
    ["Manhwa", { ko: "웹툰/만화", tr: "Manhwa", hi: "मानह्वा" }],
    ["Manhua", { ko: "만화(중국)", tr: "Manhua", hi: "मानहुआ" }],
    ["Novelas ligeras", { ko: "라이트 노벨", tr: "Hafif Romanlar", hi: "लाइट नॉवेल" }],
    ["Novela ligera", { ko: "라이트 노벨", tr: "Hafif Roman", hi: "लाइट नॉवेल" }],
    ["Calidad 4K", { ko: "4K 화질", tr: "4K Kalite", hi: "4K क्वालिटी" }],
    ["Reproducir", { ko: "재생", tr: "Oynat", hi: "चलाएँ" }],
    ["Pausar", { ko: "일시정지", tr: "Duraklat", hi: "रोकें" }],
    ["Detalles", { ko: "상세정보", tr: "Detaylar", hi: "विवरण" }],
    ["Seguir viendo", { ko: "이어 보기", tr: "İzlemeye Devam Et", hi: "देखना जारी रखें" }],
    ["Últimos episodios", { ko: "최신 에피소드", tr: "Son Bölümler", hi: "नए एपिसोड" }],
    ["Anime más visto", { ko: "인기 애니메이션", tr: "En Çok İzlenen Animeler", hi: "सबसे लोकप्रिय एनीमे" }],
    ["Películas más vistas", { ko: "인기 영화", tr: "En Çok İzlenen Filmler", hi: "लोकप्रिय फ़िल्में" }],
    ["Estrenos de hoy", { ko: "오늘의 신작", tr: "Bugün Yayınlananlar", hi: "आज के नए एपिसोड" }],
    ["Elegido para ti", { ko: "맞춤 추천", tr: "Senin İçin Seçildi", hi: "आपके लिए चुने गए" }],
    ["¿Qué veo?", { ko: "뭐 볼까?", tr: "Ne İzlesem?", hi: "क्या देखें?" }],
    ["Calendario", { ko: "방영 일정", tr: "Takvim", hi: "शेड्यूल" }],
    ["Géneros", { ko: "장르", tr: "Türler", hi: "शैलियाँ" }],
    ["Aleatorio", { ko: "랜덤 추천", tr: "Rastgele", hi: "रैंडम" }],
    ["Mi lista", { ko: "내 목록", tr: "Listem", hi: "मेरी सूची" }],
    ["Lista", { ko: "목록", tr: "Liste", hi: "सूची" }],
    ["Favoritas", { ko: "즐겨찾기", tr: "Favoriler", hi: "पसंदीदा" }],
    ["Favoritos", { ko: "즐겨찾기", tr: "Favoriler", hi: "पसंदीदा" }],
    ["Historial", { ko: "시청 기록", tr: "Geçmiş", hi: "इतिहास" }],
    ["Descargas", { ko: "다운로드", tr: "İndirilenler", hi: "डाउनलोड" }],
    ["Descargar", { ko: "다운로드", tr: "İndir", hi: "डाउनलोड करें" }],
    ["Fuentes", { ko: "소스", tr: "Kaynaklar", hi: "स्रोत" }],
    ["Estadísticas", { ko: "통계", tr: "İstatistikler", hi: "आँकड़े" }],
    ["Ver juntos", { ko: "함께 보기", tr: "Birlikte İzle", hi: "साथ देखें" }],
    ["Perfil", { ko: "프로필", tr: "Profil", hi: "प्रोफ़ाइल" }],
    ["Ajustes", { ko: "설정", tr: "Ayarlar", hi: "सेटिंग्स" }],
    ["General", { ko: "일반", tr: "Genel", hi: "सामान्य" }],
    ["Reproducción", { ko: "재생", tr: "Oynatma", hi: "प्लेबैक" }],
    ["Subtítulos", { ko: "자막", tr: "Altyazılar", hi: "सबटाइटल्स" }],
    ["Idiomas", { ko: "언어", tr: "Diller", hi: "भाषाएँ" }],
    ["Idioma", { ko: "언어", tr: "Dil", hi: "भाषा" }],
    ["Idioma de la app", { ko: "앱 언어", tr: "Uygulama dili", hi: "ऐप की भाषा" }],
    ["Apariencia", { ko: "화면 스타일", tr: "Görünüm", hi: "रूप-रंग" }],
    ["Notificaciones", { ko: "알림", tr: "Bildirimler", hi: "सूचनाएँ" }],
    ["Red y DNS (Anti-bloqueo)", { ko: "네트워크 및 DNS", tr: "Ağ ve DNS (Engel Aşma)", hi: "नेटवर्क और DNS" }],
    ["Almacenamiento", { ko: "저장공간", tr: "Depolama", hi: "स्टोरेज" }],
    ["Tus datos", { ko: "내 데이터", tr: "Verilerin", hi: "आपका डेटा" }],
    ["Importar, exportar y borrar", { ko: "가져오기, 내보내기 및 삭제", tr: "İçe/Dışa Aktar ve Sil", hi: "इम्पोर्ट, एक्सपोर्ट और हटाएँ" }],
    ["Contenido", { ko: "콘텐츠", tr: "İçerik", hi: "कंटेंट" }],
    ["Privacidad y spoilers", { ko: "개인정보 및 스포일러", tr: "Gizlilik ve Spoiler", hi: "गोपनीयता और स्पॉइलर" }],
    ["Ayuda", { ko: "도움말", tr: "Yardım", hi: "मदद" }],
    ["Reiniciar ahora", { ko: "지금 재시작", tr: "Şimdi yeniden başlat", hi: "अभी रीस्टार्ट करें" }],
    ["Cancelar", { ko: "취소", tr: "İptal", hi: "रद्द करें" }],
    ["Guardar", { ko: "저장", tr: "Kaydet", hi: "सेव करें" }],
    ["Borrar", { ko: "지우기", tr: "Temizle", hi: "साफ़ करें" }],
    ["Reintentar", { ko: "다시 시도", tr: "Tekrar dene", hi: "फिर से प्रयास करें" }],
    ["Cargar más", { ko: "더 보기", tr: "Daha fazla yükle", hi: "और लोड करें" }],
    ["Sin resultados", { ko: "결과 없음", tr: "Sonuç bulunamadı", hi: "कोई परिणाम नहीं मिला" }],
    ["Buscando…", { ko: "검색 중…", tr: "Aranıyor…", hi: "खोज रहा है…" }],
    ["Episodio", { ko: "에피소드", tr: "Bölüm", hi: "एपिसोड" }],
    ["Episodios", { ko: "에피소드", tr: "Bölümler", hi: "एपिसोड" }],
    ["episodios", { ko: "화", tr: "bölüm", hi: "एपिसोड" }],
    ["Tendencia", { ko: "인기 급상승", tr: "Trend", hi: "ट्रेंडिंग" }],
    ["Tendencias", { ko: "인기 급상승", tr: "Trendler", hi: "ट्रेंडिंग" }],
    ["Popular", { ko: "인기순", tr: "Popüler", hi: "लोकप्रिय" }],
    ["Populares", { ko: "인기순", tr: "Popüler", hi: "लोकप्रिय" }],
    ["Nota", { ko: "평점순", tr: "Puan", hi: "रेटिंग" }],
    ["Mejor valorados", { ko: "최고 평점", tr: "En Yüksek Puanlı", hi: "सर्वोच्च रेटेड" }],
    ["Nuevo", { ko: "최신순", tr: "Yeni", hi: "नया" }],
    ["Nuevos", { ko: "최신순", tr: "Yeni", hi: "नए" }],
    ["Ordenar", { ko: "정렬", tr: "Sırala", hi: "क्रमबद्ध करें" }],
    ["Filtros", { ko: "필터", tr: "Filtreler", hi: "फ़िल्टर" }],
    ["Acción", { ko: "액션", tr: "Aksiyon", hi: "एक्शन" }],
    ["Aventura", { ko: "모험", tr: "Macera", hi: "रोमांच" }],
    ["Comedia", { ko: "코미디", tr: "Komedi", hi: "कॉमेडी" }],
    ["Drama", { ko: "드라마", tr: "Dram", hi: "ड्रामा" }],
    ["Fantasía", { ko: "판타지", tr: "Fantastik", hi: "फैंटेसी" }],
    ["Romance", { ko: "로맨스", tr: "Romantik", hi: "रोमांस" }],
    ["Terror", { ko: "공포", tr: "Korku", hi: "हॉरर" }],
    ["Misterio", { ko: "미스터리", tr: "Gizem", hi: "रहस्य" }],
    ["Suspense", { ko: "스릴러", tr: "Gerilim", hi: "थ्रिलर" }],
    ["Ciencia ficción", { ko: "SF", tr: "Bilim Kurgu", hi: "साइंस-फ़िक्शन" }],
    ["Deportes", { ko: "스포츠", tr: "Spor", hi: "खेल" }],
    ["Crimen", { ko: "범죄", tr: "Suç", hi: "क्राइम" }],
    ["Familia", { ko: "가족", tr: "Aile", hi: "पारिवारिक" }],
    ["Historia", { ko: "역사", tr: "Tarih", hi: "इतिहास" }],
    ["Guerra", { ko: "전쟁", tr: "Savaş", hi: "युद्ध" }],
    ["Psicológico", { ko: "심리", tr: "Psikolojik", hi: "मनोवैज्ञानिक" }],
    ["Sobrenatural", { ko: "초자연", tr: "Doğaüstü", hi: "अलौकिक" }],
    ["Recuentos de la vida", { ko: "일상", tr: "Günlük Yaşam", hi: "दैनिक जीवन" }],
    ["Viendo", { ko: "시청 중", tr: "İzleniyor", hi: "देख रहे हैं" }],
    ["Pendientes", { ko: "볼 예정", tr: "İzlenecek", hi: "देखने की योजना" }],
    ["Completados", { ko: "완료", tr: "Tamamlandı", hi: "पूर्ण" }],
    ["En pausa", { ko: "보류 중", tr: "Beklemede", hi: "रुका हुआ" }],
    ["Abandonados", { ko: "중단", tr: "Bırakıldı", hi: "छोड़ा हुआ" }],
    ["Calidad", { ko: "화질", tr: "Kalite", hi: "क्वालिटी" }],
    ["Velocidad", { ko: "재생 속도", tr: "Hız", hi: "गति" }],
    ["Normal", { ko: "보통", tr: "Normal", hi: "सामान्य" }],
    ["Suave", { ko: "약하게", tr: "Hafif", hi: "हल्का" }],
    ["Fuerte", { ko: "강하게", tr: "Güçlü", hi: "तेज़" }],
    ["Pista de audio", { ko: "오디오 트랙", tr: "Ses parçası", hi: "ऑडियो ट्रैक" }],
    ["Doblaje", { ko: "더빙", tr: "Dublaj", hi: "डब" }],
    ["Subtitulado", { ko: "자막", tr: "Altyazılı", hi: "सबटाइटल्ड" }],
    ["Idioma del doblaje", { ko: "더빙 언어", tr: "Dublaj dili", hi: "डब की भाषा" }],
    ["Hardsub (subtítulos integrados)", { ko: "하드섭 (영상 내장 자막)", tr: "Hardsub (gömülü altyazı)", hi: "हार्डसब (वीडियो में जड़े सबटाइटल्स)" }],
    ["Graba los subtítulos directamente sobre el vídeo en anime, películas y series.", { ko: "애니, 영화, 시리즈 영상 위에 자막을 직접 렌더링합니다.", tr: "Anime, film ve dizilerde altyazıları doğrudan görüntüye işler.", hi: "एनीमे, फ़िल्मों और टीवी शो में सबटाइटल्स सीधे वीडियो पर रेंडर करता है।" }],
    ["Enviar a TV", { ko: "TV로 전송", tr: "TV’ye Yayınla", hi: "टीवी पर कास्ट करें" }],
    ["Enviar a TV (Cast)", { ko: "TV로 전송 (캐스트)", tr: "TV’ye Yayınla (Cast)", hi: "टीवी पर कास्ट करें (Cast)" }],
    ["Vibración y respuesta háptica", { ko: "햅틱 및 진동", tr: "Dokunsal Geri Bildirim ve Titreşim", hi: "हैप्टिक्स और वाइब्रेशन" }],
    ["Respuesta háptica y vibraciones", { ko: "햅틱 피드백 및 진동", tr: "Dokunsal geri bildirim ve titreşim", hi: "हैप्टिक फ़ीडबैक और वाइब्रेशन" }],
    ["Intensidad de vibración", { ko: "진동 강도", tr: "Titreşim şiddeti", hi: "वाइब्रेशन की तीव्रता" }],
    ["Gestos en el reproductor", { ko: "플레이어 제스처", tr: "Oynatıcı hareketleri", hi: "प्लेयर जेस्चर" }],
    ["Desliza izquierda para brillo, derecha para volumen o mantén pulsado para velocidad 2×.", { ko: "왼쪽 스와이프로 밝기, 오른쪽으로 음량 조절, 길게 눌러 2배속 재생.", tr: "Parlaklık için sola, ses için sağa kaydırın veya 2× hız için basılı tutun.", hi: "ब्राइटनेस के लिए बाएँ, वॉल्यूम के लिए दाएँ स्वाइप करें या 2× स्पीड के लिए दबाए रखें।" }],
    ["Imagen en imagen automática (PiP)", { ko: "자동 화면 속 화면 (PiP)", tr: "Otomatik Resim İçinde Resim (PiP)", hi: "ऑटो पिक्चर-इन-पिक्चर (PiP)" }],
    ["Minimiza el vídeo en una ventana flotante al salir al inicio mientras reproduce.", { ko: "재생 중 홈으로 이동하면 자동으로 플로팅 창으로 전환합니다.", tr: "Oynatırken ana ekrana dönüldüğünde videoyu küçük pencereye alır.", hi: "वीडियो चलते समय होम जाने पर अपने-आप फ़्लोटिंग विंडो में खुलता है।" }],
    ["Saltar intro y outro automáticamente", { ko: "오프닝·엔딩 자동 건너뛰기", tr: "Giriş ve kapanışı otomatik atla", hi: "इंट्रो और आउट्रो ऑटो-स्किप करें" }],
    ["Salta la apertura y el cierre en cuanto aparecen.", { ko: "오프닝과 엔딩이 시작되면 자동으로 건너뜁니다.", tr: "Açılış ve kapanış jeneriklerini başlar başlamaz atlar.", hi: "ओपनिंग और एंडिंग शुरू होते ही अपने-आप स्किप करता है।" }],
    ["Brillo", { ko: "밝기", tr: "Parlaklık", hi: "ब्राइटनेस" }],
    ["Volumen", { ko: "음량", tr: "Ses", hi: "वॉल्यूम" }],
    ["Intro saltada", { ko: "오프닝 건너뜀", tr: "Giriş atlandı", hi: "इंट्रो स्किप किया गया" }],
    ["Películas vistas", { ko: "시청한 영화", tr: "İzlenen filmler", hi: "देखी गई फ़िल्में" }],
    ["días seguidos", { ko: "일 연속", tr: "günlük seri", hi: "दिन की स्ट्रीक" }],
    ["Buscar anime, películas, series y manga", { ko: "애니, 영화, 시리즈, 만화 검색", tr: "Anime, film, dizi ve manga ara", hi: "एनीमे, फ़िल्में, टीवी शो और मांगा खोजें" }],
    ["Buscar manga, manhwa…", { ko: "만화, 웹툰 검색…", tr: "Manga, manhwa ara…", hi: "मांगा, मानह्वा खोजें…" }],
    ["Buscar series o películas turcas…", { ko: "터키 드라마 또는 영화 검색…", tr: "Türk dizisi veya filmi ara…", hi: "तुर्की सीरीज़ या फ़िल्में खोजें…" }],
    ["Series y películas turcas con subtítulos en HD y Full HD", { ko: "HD/Full HD 자막이 포함된 터키 드라마 및 영화", tr: "HD ve Full HD altyazılı Türk dizileri ve filmleri", hi: "HD और Full HD सबटाइटल्स के साथ तुर्की टीवी शो और फ़िल्में" }],
    ["Catálogo", { ko: "카탈로그", tr: "Katalog", hi: "कैटलॉग" }],
    ["Volver a la serie", { ko: "시리즈로 돌아가기", tr: "Diziye dön", hi: "सीरीज़ पर वापस जाएँ" }],
    ["Cargando vídeo…", { ko: "동영상 로딩 중…", tr: "Video yükleniyor…", hi: "वीडियो लोड हो रहा है…" }],
    ["Sincronizar ahora", { ko: "지금 동기화", tr: "Şimdi senkronize et", hi: "अभी सिंक करें" }],
    ["Desconectar", { ko: "연결 해제", tr: "Bağlantıyı kes", hi: "डिस्कनेक्ट करें" }],
    ["Usuario de MyAnimeList", { ko: "MyAnimeList 사용자 이름", tr: "MyAnimeList kullanıcı adı", hi: "MyAnimeList यूज़रनेम" }],
    ["Enviar progreso automáticamente a MAL", { ko: "MAL에 시청 진행 자동 동기화", tr: "İlerlemeyi MAL’e otomatik gönder", hi: "MAL पर प्रगति ऑटो-सिंक करें" }],
    ["Enviar progreso automáticamente a SIMKL", { ko: "SIMKL에 시청 기록 자동 동기화", tr: "İlerlemeyi SIMKL’e otomatik gönder", hi: "SIMKL पर प्रगति ऑटो-सिंक करें" }],
    ["Sincroniza tu historial y progreso de Anime, Películas y Series con tu cuenta de SIMKL.", { ko: "SIMKL 계정으로 애니, 영화, TV 시리즈 시청 기록과 진행 상황을 동기화합니다.", tr: "Anime, Film ve Dizi izleme geçmişinizi SIMKL hesabınızla senkronize edin.", hi: "अपने SIMKL खाते से एनीमे, फ़िल्मों और टीवी शो का इतिहास और प्रगति सिंक करें।" }],
    ["Temporizador", { ko: "취침 타이머", tr: "Uyku zamanlayıcısı", hi: "स्लीप टाइमर" }],
    ["Formato de imagen", { ko: "화면 비율", tr: "Görüntü oranı", hi: "आस्पेक्ट रेशियो" }],
    ["Ajustar", { ko: "화면 맞춤", tr: "Sığdır", hi: "फ़िट" }],
    ["Rellenar", { ko: "화면 채우기", tr: "Doldur", hi: "फ़िल" }],
    ["Estirar", { ko: "늘리기", tr: "Genişlet", hi: "स्ट्रेच" }],
    ["Descubrir", { ko: "둘러보기", tr: "Keşfet", hi: "खोजें" }],
    ["Tuyo", { ko: "내 공간", tr: "Senin", hi: "आपका" }],
    ["Con amigos", { ko: "친구와 함께", tr: "Arkadaşlarla", hi: "दोस्तों के साथ" }],
    ["Cuenta", { ko: "계정", tr: "Hesap", hi: "खाता" }],
    ["Centro", { ko: "메뉴", tr: "Merkez", hi: "केंद्र" }],
    ["Invitado", { ko: "게스트", tr: "Misafir", hi: "अतिथि" }],
    ["Gestos del reproductor", { ko: "플레이어 제스처", tr: "Oynatıcı hareketleri", hi: "प्लेयर जेस्चर" }],
    ["Imagen en imagen automático (PiP)", { ko: "자동 PIP 모드", tr: "Otomatik Pencere içinde Pencere (PiP)", hi: "ऑटोमैटिक पिक्चर-इन-पिक्चर (PiP)" }],
    ["Saltar intros y outros automáticamente", { ko: "오프닝 및 엔딩 자동 건너뛰기", tr: "İntro ve autroları otomatik atla", hi: "इंट्रो और आउट्रो ऑटो-स्किप करें" }],
    ["La app y sus subtítulos usan este idioma.", { ko: "앱과 자막에 이 언어가 사용됩니다.", tr: "Uygulama ve altyazılar bu dili kullanır.", hi: "ऐप और इसके सबटाइटल्स इस भाषा का उपयोग करते हैं।" }],
    ["Shaders e imagen", { ko: "셰이더 및 화질", tr: "Gölgelendiriciler ve görüntü", hi: "शेडर्स और पिक्चर" }],
    ["Extensiones y fuentes", { ko: "확장 기능 및 소스", tr: "Eklentiler ve kaynaklar", hi: "एक्सटेंशन और सोर्स" }],
    ["Sincronización (AniList · MAL · SIMKL)", { ko: "계정 동기화 (AniList · MAL · SIMKL)", tr: "Senkronizasyon (AniList · MAL · SIMKL)", hi: "सिंक हब (AniList · MAL · SIMKL)" }],
    ["Enviar mis cambios", { ko: "내 기록 보내기", tr: "Değişikliklerimi gönder", hi: "मेरे बदलाव भेजें" }],
    ["Traer sus cambios", { ko: "외부 기록 가져오기", tr: "Değişiklikleri al", hi: "उनके बदलाव लाएँ" }],
    ["Reglas de sincronización", { ko: "동기화 설정", tr: "Senkronizasyon ayarları", hi: "सिंक नियम" }],
    ["Actividad reciente", { ko: "최근 활동", tr: "Son etkinlikler", hi: "हाल की गतिविधि" }],
    ["Más series turcas", { ko: "더 많은 터키 드라마", tr: "Daha fazla Türk dizisi", hi: "और तुर्की सीरीज़" }],
    ["Destacado", { ko: "추천작", tr: "Öne Çıkan", hi: "फ़ीचर्ड" }],
    ["Ver todo", { ko: "모두 보기", tr: "Tümünü gör", hi: "सभी देखें", vi: "Xem tất cả", zh: "查看全部" }],
    ["Explorar todo", { ko: "전체 탐색", tr: "Hepsini keşfet", hi: "सब एक्सप्लोर करें", vi: "Khám phá tất cả", zh: "浏览全部" }],
    ["Sincronización de audio", { ko: "오디오 싱크", tr: "Ses senkronizasyonu", hi: "ऑडियो सिंक", vi: "Đồng bộ âm thanh", zh: "音频同步" }],
    ["Sincronizando audio", { ko: "오디오 동기화 중", tr: "Ses senkronize ediliyor", hi: "ऑडियो सिंक हो रहा है", vi: "Đang đồng bộ âm thanh", zh: "正在同步音频" }],
    ["Ajusta el audio si el doblaje externo va adelantado o retrasado.", { ko: "외부 더빙이 빠르거나 늦으면 오디오를 조정하세요.", tr: "Harici dublaj önde veya gerideyse sesi ayarlayın.", hi: "यदि बाहरी डब आगे या पीछे हो तो ऑडियो समायोजित करें।", vi: "Điều chỉnh âm thanh nếu bản lồng tiếng ngoài bị sớm hoặc trễ.", zh: "如果外挂配音提前或延迟，请在此微调音频。" }],
    ["Audio cambiado a pista nativa", { ko: "기본 더빙 트랙으로 전환됨", tr: "Yerel dublaj akışına geçildi", hi: "नेटिव डब स्ट्रीम पर स्विच किया गया", vi: "Đã chuyển sang luồng lồng tiếng gốc", zh: "已切换为原生配音流" }],
    ["No se pudo cargar el doblaje externo.", { ko: "외부 더빙을 불러올 수 없습니다.", tr: "Harici dublaj yüklenemedi.", hi: "बाहरी डब लोड नहीं हो सका।", vi: "Không thể tải bản lồng tiếng ngoài.", zh: "无法加载外挂配音。" }],
    ["No disponible en Español para este episodio", { ko: "이 에피소드는 스페인어 더빙이 없습니다", tr: "Bu bölüm için İspanyolca dublaj yok", hi: "इस एपिसोड के लिए स्पेनिश डब उपलब्ध नहीं है", vi: "Tập này chưa có lồng tiếng Tây Ban Nha", zh: "本集暂不支持西班牙语配音" }],
    ["Idioma de doblaje", { ko: "기본 더빙 오디오", tr: "Varsayılan dublaj sesi", hi: "डिफ़ॉल्ट डब ऑडियो", vi: "Âm thanh lồng tiếng mặc định", zh: "默认配音语言" }],
    ["Contenido en inicio", { ko: "홈 카탈로그", tr: "Ana sayfa kataloğu", hi: "होम कैटलॉग", vi: "Danh mục trang chủ", zh: "首页片库" }],
    ["Solo Anime", { ko: "애니메이션만", tr: "Sadece Anime", hi: "केवल एनीमे", vi: "Chỉ Anime", zh: "仅限动漫" }],
    ["Cine y Series", { ko: "영화 및 시리즈", tr: "Filmler ve Diziler", hi: "फ़िल्में और सीरीज़", vi: "Phim lẻ & Phim bộ", zh: "电影与剧集" }],
    ["Sala compartida en directo", { ko: "실시간 공유 방", tr: "Canlı ortak oda", hi: "लाइव साझा कमरा", vi: "Phòng xem chung trực tiếp", zh: "实时共享放映室" }],
    ["Biblioteca e historial", { ko: "라이브러리 및 기록", tr: "Kitaplık ve geçmiş", hi: "लाइब्रेरी और इतिहास", vi: "Thư viện & lịch sử", zh: "片库与观看记录" }],
    ["Anime aleatorio", { ko: "랜덤 애니메이션", tr: "Rastgele anime", hi: "रैंडम एनीमे", vi: "Anime ngẫu nhiên", zh: "随机动漫" }],
    ["Buscar películas", { ko: "영화 검색", tr: "Film ara", hi: "फ़िल्में खोजें", vi: "Tìm phim lẻ", zh: "搜索电影" }],
    ["Buscar series", { ko: "TV 시리즈 검색", tr: "Dizi ara", hi: "टीवी शो खोजें", vi: "Tìm phim bộ", zh: "搜索剧集" }],
    ["Buscar series turcas", { ko: "터키 드라마 검색", tr: "Türk dizisi ara", hi: "तुर्की सीरीज़ खोजें", vi: "Tìm phim Thổ Nhĩ Kỳ", zh: "搜索土耳其剧" }],
    ["Ver más", { ko: "더 보기", tr: "Daha fazla", hi: "और देखें", vi: "Xem thêm", zh: "展开" }],
    ["Ver menos", { ko: "간략히", tr: "Daha az", hi: "कम देखें", vi: "Thu gọn", zh: "收起" }],
    ["A continuación", { ko: "다음 추천", tr: "Sıradaki", hi: "आगे देखें", vi: "Tiếp theo", zh: "接下来" }],
    ["13 películas · Cronológico", { ko: "13편 · 연대순", tr: "13 film · Kronolojik", hi: "13 फ़िल्में · कालक्रम", vi: "13 phim · Theo trình tự", zh: "13部电影 · 时间线" }],
    ["10 películas · Dark Knight · Arkham", { ko: "10편 · 다크 나이트 · 아캄", tr: "10 film · Dark Knight · Arkham", hi: "10 फ़िल्में · डार्क नाइट · आर्कहम", vi: "10 phim · Dark Knight · Arkham", zh: "10部电影 · 黑暗骑士 · 阿卡姆" }],
    ["3 películas · Tony Stark", { ko: "3편 · 토니 스타크", tr: "3 film · Tony Stark", hi: "3 फ़िल्में · टोनी स्टार्क", vi: "3 phim · Tony Stark", zh: "3部电影 · 托尼·斯塔克" }],
    ["5 entregas · Clásico + TYBW", { ko: "5작품 · 클래식 + 천년혈전", tr: "5 yapım · Klasik + TYBW", hi: "5 भाग · क्लासिक + TYBW", vi: "5 phần · Cổ điển + TYBW", zh: "5部 · 经典 + 千年血战篇" }],
    ["10 películas · Raimi · MCU · Verse", { ko: "10편 · 레이미 · MCU · 버스", tr: "10 film · Raimi · MCU · Verse", hi: "10 फ़िल्में · रेमी · MCU · वर्स", vi: "10 phim · Raimi · MCU · Verse", zh: "10部电影 · 雷米 · MCU · 蜘蛛宇宙" }],
    ["8 películas · Justice League", { ko: "8편 · 저스티스 리그", tr: "8 film · Justice League", hi: "8 फ़िल्में · जस्टिस लीग", vi: "8 phim · Justice League", zh: "8部电影 · 正义联盟" }],
    ["8 títulos · Cronológico", { ko: "8작품 · 연대순", tr: "8 yapım · Kronolojik", hi: "8 शीर्षक · कालक्रम", vi: "8 tác phẩm · Theo trình tự", zh: "8部作品 · 时间线" }],
    ["7 arcos · Orden exacto", { ko: "7개 아크 · 정확한 순서", tr: "7 ark · Tam sıra", hi: "7 आर्क · सही क्रम", vi: "7 phần · Đúng thứ tự", zh: "7篇章 · 精确顺序" }],
    ["5 arcos · Kimetsu no Yaiba", { ko: "5개 아크 · 귀멸의 칼날", tr: "5 ark · Kimetsu no Yaiba", hi: "5 आर्क · किमेत्सु नो याइबा", vi: "5 phần · Thanh Gươm Diệt Quỷ", zh: "5篇章 · 鬼灭之刃" }],
    ["3 entregas · Orden exacto", { ko: "3작품 · 정확한 순서", tr: "3 yapım · Tam sıra", hi: "3 भाग · सही क्रम", vi: "3 phần · Đúng thứ tự", zh: "3部 · 精确顺序" }],
    ["4 entregas · DB · Z · Super", { ko: "4작품 · DB · Z · 슈퍼", tr: "4 yapım · DB · Z · Super", hi: "4 भाग · DB · Z · सुपर", vi: "4 phần · DB · Z · Super", zh: "4部 · 龙珠 · Z · 超" }],
    ["2 series · Naruto + Shippuden", { ko: "2시리즈 · 나루토 + 질풍전", tr: "2 dizi · Naruto + Shippuden", hi: "2 सीरीज़ · नारुतो + शिपूडेन", vi: "2 bộ · Naruto + Shippuden", zh: "2部剧集 · 火影 + 疾风传" }],
    ["7 temporadas · U.A.", { ko: "7시즌 · 유에이 고교", tr: "7 sezon · U.A.", hi: "7 सीज़न · U.A.", vi: "7 mùa · U.A.", zh: "7季 · 雄英高中" }],
    ["4 películas · Capítulos 1–4", { ko: "4편 · 챕터 1–4", tr: "4 film · Bölüm 1–4", hi: "4 फ़िल्में · अध्याय 1–4", vi: "4 phim · Chương 1–4", zh: "4部电影 · 第1–4章" }],
    ["10 películas · Cronológico", { ko: "10편 · 연대순", tr: "10 film · Kronolojik", hi: "10 फ़िल्में · कालक्रम", vi: "10 phim · Theo trình tự", zh: "10部电影 · 时间线" }],
    ["7 películas · Ethan Hunt", { ko: "7편 · 이선 헌트", tr: "7 film · Ethan Hunt", hi: "7 फ़िल्में · ईथन हंट", vi: "7 phim · Ethan Hunt", zh: "7部电影 · 伊森·亨特" }],
    ["6 películas · Isla Nublar", { ko: "6편 · 이슬라 누블라", tr: "6 film · Isla Nublar", hi: "6 फ़िल्में · इस्ला नुब्लार", vi: "6 phim · Đảo Nublar", zh: "6部电影 · 努布拉岛" }],
    ["5 películas · Jack Sparrow", { ko: "5편 · 잭 스패로우", tr: "5 film · Jack Sparrow", hi: "5 फ़िल्में · जैक स्पैरो", vi: "5 phim · Jack Sparrow", zh: "5部电影 · 杰克·斯派罗" }],
    ["10 clásicos esenciales", { ko: "필수 명작 10선", tr: "10 temel klasik", hi: "10 क्लासिक फ़िल्में", vi: "10 kinh điển không thể bỏ qua", zh: "10部必看经典" }],
    ["6 películas · Tierra Media", { ko: "6편 · 가운데땅", tr: "6 film · Orta Dünya", hi: "6 फ़िल्में · मिडिल-अर्थ", vi: "6 phim · Trung Địa", zh: "6部电影 · 中土世界" }],
    ["8 películas · Hogwarts", { ko: "8편 · 호그와트", tr: "8 film · Hogwarts", hi: "8 फ़िल्में · हॉगवर्ट्स", vi: "8 phim · Hogwarts", zh: "8部电影 · 霍格沃茨" }],
    ["7 obras maestras", { ko: "걸작 7선", tr: "7 başyapıt", hi: "7 सर्वश्रेष्ठ फ़िल्में", vi: "7 kiệt tác", zh: "7部大师杰作" }],
    ["Series, ajustes, funciones…", { ko: "작품, 설정, 기능…", tr: "Diziler, ayarlar, özellikler…", hi: "सीरीज़, सेटिंग्स, फ़ीचर…", vi: "Phim, cài đặt, tính năng…", zh: "番剧、设置、功能…" }],
    ["En la app", { ko: "앱 메뉴", tr: "Uygulamada", hi: "ऐप में", vi: "Trong ứng dụng", zh: "应用内" }],
    ["En tu biblioteca", { ko: "내 라이브러리", tr: "Kütüphanende", hi: "आपकी लाइब्रेरी में", vi: "Trong thư viện", zh: "在你的片库中" }],
    ["Pedir un anime", { ko: "애니 요청하기", tr: "Anime iste", hi: "एनीमे अनुरोध करें", vi: "Yêu cầu anime", zh: "求番" }],
    ["Informar de un problema", { ko: "문제 신고", tr: "Sorun bildir", hi: "समस्या रिपोर्ट करें", vi: "Báo lỗi", zh: "反馈问题" }],
    ["Acerca de RE:OTAKU", { ko: "RE:OTAKU 정보", tr: "RE:OTAKU hakkında", hi: "RE:OTAKU के बारे में", vi: "Giới thiệu RE:OTAKU", zh: "关于 RE:OTAKU" }],
    ["Películas nuevas", { ko: "신작 영화", tr: "Yeni filmler", hi: "नई फ़िल्में", vi: "Phim lẻ mới", zh: "新上映电影" }],
    ["Series nuevas", { ko: "신작 시리즈", tr: "Yeni diziler", hi: "नई सीरीज़", vi: "Phim bộ mới", zh: "新剧集" }],
    ["Próximamente", { ko: "공개 예정", tr: "Yakında", hi: "जल्द आ रहा है", vi: "Sắp ra mắt", zh: "即将上线" }],
    ["De tu lista", { ko: "내 목록에서", tr: "Listenden", hi: "आपकी सूची से", vi: "Từ danh sách của bạn", zh: "来自你的片单" }],
    ["Tendencias de la semana", { ko: "이번 주 인기", tr: "Haftanın trendleri", hi: "इस सप्ताह के ट्रेंड", vi: "Xu hướng tuần này", zh: "本周热门" }],
    ["Títulos", { ko: "작품", tr: "İçerikler", hi: "शीर्षक", vi: "Tác phẩm", zh: "作品" }],
    ["Búsqueda completa", { ko: "전체 검색", tr: "Tam arama", hi: "पूर्ण खोज", vi: "Tìm kiếm đầy đủ", zh: "完整搜索" }],
    ["Ver todos los resultados", { ko: "모든 결과 보기", tr: "Tüm sonuçları gör", hi: "सभी परिणाम देखें", vi: "Xem tất cả kết quả", zh: "查看全部结果" }],
    ["Duración", { ko: "길이", tr: "Süre", hi: "अवधि", vi: "Thời lượng", zh: "时长" }],
    ["Época", { ko: "시대", tr: "Dönem", hi: "युग", vi: "Thời kỳ", zh: "年代" }],
    ["Sorpréndeme", { ko: "랜덤 추천", tr: "Şaşırt beni", hi: "मुझे चौंकाएँ", vi: "Bất ngờ", zh: "随机推荐" }],
    ["Da igual", { ko: "상관없음", tr: "Fark etmez", hi: "कोई भी", vi: "Sao cũng được", zh: "无所谓" }],
    ["Clásico", { ko: "클래식", tr: "Klasik", hi: "क्लासिक", vi: "Cổ điển", zh: "经典" }],
    ["Saga", { ko: "사가", tr: "Seri", hi: "सागा", vi: "Tuyển tập", zh: "系列" }],
    ["Cerrar", { ko: "닫기", tr: "Kapat", hi: "बंद करें", vi: "Đóng", zh: "关闭" }],
    ["Audio", { ko: "오디오", tr: "Ses", hi: "ऑडियो", vi: "Âm thanh", zh: "音频" }],
    ["Japonés", { ko: "일본어", tr: "Japonca", hi: "जापानी", vi: "Tiếng Nhật", zh: "日语" }],
    ["Inglés", { ko: "영어", tr: "İngilizce", hi: "अंग्रेज़ी", vi: "Tiếng Anh", zh: "英语" }],
    ["Con subtítulos", { ko: "자막 포함", tr: "Altyazılı", hi: "सबटाइटल सहित", vi: "Có phụ đề", zh: "带字幕" }],
    ["Doblaje, subtítulos opcionales", { ko: "더빙, 선택 자막", tr: "Dublaj, isteğe bağlı altyazı", hi: "डब, वैकल्पिक सबटाइटल", vi: "Lồng tiếng, phụ đề tùy chọn", zh: "配音，可选字幕" }],
    ["Este episodio no tiene doblaje", { ko: "이 에피소드는 더빙이 없습니다", tr: "Bu bölümde dublaj yok", hi: "इस एपिसोड के लिए डब उपलब्ध नहीं है", vi: "Tập này không có lồng tiếng", zh: "本集暂无配音" }],
    ["Actualización disponible", { ko: "업데이트 가능", tr: "Güncelleme mevcut", hi: "अपडेट उपलब्ध है", vi: "Có bản cập nhật", zh: "发现新版本" }],
    ["La versión oficial ya está disponible", { ko: "정식 버전이 출시되었습니다", tr: "Resmi sürüm hazır", hi: "आधिकारिक संस्करण उपलब्ध है", vi: "Phiên bản chính thức đã sẵn sàng", zh: "正式版现已发布" }],
    ["Descargar desde el navegador", { ko: "브라우저에서 다운로드", tr: "Tarayıcıdan indir", hi: "ब्राउज़र से डाउनलोड करें", vi: "Tải qua trình duyệt", zh: "通过浏览器下载" }],
    ["Descargando…", { ko: "다운로드 중…", tr: "İndiriliyor…", hi: "डाउनलोड हो रहा है…", vi: "Đang tải xuống…", zh: "正在下载…" }],
    ["Nada por aquí todavía.", { ko: "아직 항목이 없습니다.", tr: "Burada henüz bir şey yok.", hi: "यहाँ अभी कुछ नहीं है।", vi: "Chưa có gì ở đây.", zh: "这里暂时还没有内容。" }],
    ["No se pudo cargar", { ko: "불러올 수 없습니다", tr: "Yüklenemedi", hi: "लोड नहीं हो सका", vi: "Không thể tải", zh: "无法加载" }],
    ["Buscar anime", { ko: "애니 검색", tr: "Anime ara", hi: "एनीमे खोजें", vi: "Tìm anime", zh: "搜索动漫" }],
    ["Buscar películas y anime", { ko: "영화 및 애니 검색", tr: "Film ve anime ara", hi: "फ़िल्में और एनीमे खोजें", vi: "Tìm phim và anime", zh: "搜索电影和动漫" }],
    ["Buscar series y anime", { ko: "시리즈 및 애니 검색", tr: "Dizi ve anime ara", hi: "सीरीज़ और एनीमे खोजें", vi: "Tìm phim bộ và anime", zh: "搜索剧集和动漫" }],
    ["Buscar anime, películas y series", { ko: "애니, 영화, 시리즈 검색", tr: "Anime, film ve dizi ara", hi: "एनीमे, फ़िल्में और सीरीज़ खोजें", vi: "Tìm anime, phim lẻ và phim bộ", zh: "搜索动漫、电影和剧集" }],
    ["Buscar en 4K", { ko: "4K 검색", tr: "4K'da ara", hi: "4K में खोजें", vi: "Tìm kiếm 4K", zh: "搜索 4K" }],
    ["Destacados", { ko: "추천", tr: "Öne çıkanlar", hi: "विशेष", vi: "Nổi bật", zh: "精选" }],
    ["Próximos", { ko: "예정작", tr: "Yakında", hi: "आगामी", vi: "Sắp ra mắt", zh: "即将上线" }],
    ["Esta temporada", { ko: "이번 시즌", tr: "Bu sezon", hi: "इस सीज़न", vi: "Mùa này", zh: "本季新番" }],
    ["Recientes", { ko: "최근", tr: "Son eklenenler", hi: "हाल के", vi: "Gần đây", zh: "最近更新" }],
    ["Ver resultados", { ko: "결과 보기", tr: "Sonuçları gör", hi: "परिणाम देखें", vi: "Xem kết quả", zh: "查看结果" }],
    ["Explorar películas", { ko: "영화 둘러보기", tr: "Filmleri keşfet", hi: "फ़िल्में एक्सप्लोर करें", vi: "Khám phá phim", zh: "浏览电影" }],
    ["títulos 4K verificados", { ko: "검증된 4K 작품", tr: "doğrulanmış 4K yapım", hi: "सत्यापित 4K शीर्षक", vi: "tác phẩm 4K đã xác minh", zh: "部已验证 4K 作品" }],
    ["Aún no hay títulos 4K verificados", { ko: "아직 검증된 4K 작품이 없습니다", tr: "Henüz doğrulanmış 4K yapım yok", hi: "अभी कोई सत्यापित 4K शीर्षक नहीं है", vi: "Chưa có tác phẩm 4K nào được xác minh", zh: "暂无已验证的 4K 作品" }],
    ["Cuando reproduzcas una película, serie o episodio en 2160p aparecerá aquí automáticamente.", { ko: "2160p 영화, 시리즈 또는 에피소드를 재생하면 여기에 자동으로 표시됩니다.", tr: "2160p bir film, dizi veya bölüm izlediğinde burada otomatik olarak görünür.", hi: "जब आप 2160p में कोई फ़िल्म, सीरीज़ या एपिसोड चलाएंगे, तो वह यहाँ अपने आप दिखाई देगी।", vi: "Khi bạn phát phim hoặc tập ở 2160p, nội dung sẽ tự động xuất hiện tại đây.", zh: "当你播放 2160p 电影、剧集或单集时，会自动显示在这里。" }],
    ["No se ha podido cargar.", { ko: "불러오지 못했습니다.", tr: "Yüklenemedi.", hi: "लोड नहीं किया जा सका।", vi: "Không thể tải.", zh: "加载失败。" }],
    ["Nada con estos filtros. Quita alguno y vuelve a probar.", { ko: "이 필터에 맞는 항목이 없습니다. 필터를 해제하고 다시 시도하세요.", tr: "Bu filtrelerle eşleşen yok. Birini kaldırıp tekrar dene.", hi: "इन फ़िल्टर से कुछ नहीं मिला। कोई फ़िल्टर हटाकर फिर से कोशिश करें।", vi: "Không có kết quả với bộ lọc này. Hãy bỏ bớt và thử lại.", zh: "当前筛选无结果，请移除部分条件后重试。" }],
    ["Mi perfil", { ko: "내 프로필", tr: "Profilim", hi: "मेरी प्रोफ़ाइल", vi: "Hồ sơ của tôi", zh: "我的资料" }],
    ["Sesión cerrada", { ko: "로그아웃됨", tr: "Çıkış yapıldı", hi: "साइन आउट किया गया", vi: "Đã đăng xuất", zh: "已退出登录" }],
    ["Japonés con subtítulos", { ko: "일본어 (자막)", tr: "Altyazılı Japonca", hi: "सबटाइटल के साथ जापानी", vi: "Tiếng Nhật kèm phụ đề", zh: "日语原声（字幕）" }],
    ["Doblaje en inglés", { ko: "영어 더빙", tr: "İngilizce dublaj", hi: "अंग्रेज़ी डब", vi: "Lồng tiếng Anh", zh: "英语配音" }],
    ["Idioma guardado", { ko: "언어가 저장됨", tr: "Dil kaydedildi", hi: "भाषा सहेजी गई", vi: "Đã lưu ngôn ngữ", zh: "语言已保存" }],
    ["¿Qué anime te gustaría ver en RE:OTAKU? Lo leemos todo.", { ko: "RE:OTAKU에서 보고 싶은 애니가 있나요? 모든 요청을 읽습니다.", tr: "RE:OTAKU'da hangi animeyi görmek istersin? Hepsini okuyoruz.", hi: "आप RE:OTAKU पर कौन-सा एनीमे देखना चाहेंगे? हम सभी अनुरोध पढ़ते हैं।", vi: "Bạn muốn xem anime nào trên RE:OTAKU? Chúng tôi đọc tất cả.", zh: "你想在 RE:OTAKU 看到哪部动漫？每条建议我们都会看。" }],
    ["Cuéntanos qué ha fallado. Lo revisamos lo antes posible.", { ko: "무엇이 잘못되었는지 알려주세요. 최대한 빨리 확인하겠습니다.", tr: "Neyin ters gittiğini anlat. En kısa sürede inceleyeceğiz.", hi: "हमें बताएं कि क्या गड़बड़ हुई। हम जल्द से जल्द जाँच करेंगे।", vi: "Hãy cho chúng tôi biết lỗi gặp phải. Chúng tôi sẽ kiểm tra sớm nhất.", zh: "请告诉我们遇到了什么问题，我们会尽快排查。" }],
    ["Cuéntanos qué ha fallado en esta página. Lo revisamos lo antes posible.", { ko: "이 페이지에서 발생한 문제를 알려주세요. 최대한 빨리 확인하겠습니다.", tr: "Bu sayfada neyin ters gittiğini anlat. En kısa sürede inceleyeceğiz.", hi: "इस पेज पर क्या गड़बड़ हुई, बताएं। हम जल्द से जल्द जाँच करेंगे।", vi: "Hãy cho biết lỗi trên trang này. Chúng tôi sẽ kiểm tra sớm nhất.", zh: "请告诉我们此页面发生了什么问题，我们会尽快排查。" }],
    ["Título del anime y, si quieres, por qué", { ko: "애니 제목과 이유(선택)", tr: "Anime adı ve istersen nedeni", hi: "एनीमे का नाम और चाहें तो कारण", vi: "Tên anime và lý do (tùy chọn)", zh: "动漫名称，以及推荐理由（可选）" }],
    ["Por ejemplo: los subtítulos van desfasados en el episodio 3", { ko: "예: 3화에서 자막 싱크가 맞지 않아요", tr: "Örneğin: 3. bölümde altyazı senkronu kaymış", hi: "उदाहरण: एपिसोड 3 में सबटाइटल सिंक से बाहर हैं", vi: "Ví dụ: phụ đề bị lệch ở tập 3", zh: "例如：第 3 集字幕不同步" }],
    ["Enviar petición", { ko: "요청 보내기", tr: "İstek gönder", hi: "अनुरोध भेजें", vi: "Gửi yêu cầu", zh: "提交请求" }],
    ["Enviar informe", { ko: "신고 보내기", tr: "Rapor gönder", hi: "रिपोर्ट भेजें", vi: "Gửi báo cáo", zh: "提交反馈" }],
    ["Petición enviada. ¡Gracias!", { ko: "요청이 전송되었습니다. 감사합니다!", tr: "İstek gönderildi. Teşekkürler!", hi: "अनुरोध भेजा गया। धन्यवाद!", vi: "Đã gửi yêu cầu. Cảm ơn bạn!", zh: "请求已发送，感谢反馈！" }],
    ["Informe enviado. ¡Gracias!", { ko: "신고가 전송되었습니다. 감사합니다!", tr: "Rapor gönderildi. Teşekkürler!", hi: "रिपोर्ट भेजी गई। धन्यवाद!", vi: "Đã gửi báo cáo. Cảm ơn bạn!", zh: "问题反馈已发送，谢谢！" }],
    ["No se pudo enviar. Inténtalo de nuevo.", { ko: "전송하지 못했습니다. 다시 시도해 주세요.", tr: "Gönderilemedi. Tekrar dene.", hi: "भेजा नहीं जा सका। कृपया फिर से कोशिश करें।", vi: "Không thể gửi. Vui lòng thử lại.", zh: "发送失败，请重试。" }],
    ["Sobre la serie", { ko: "작품 소개", tr: "Dizi hakkında", hi: "सीरीज़ के बारे में", vi: "Về bộ phim", zh: "剧集简介" }],
    ["Saltar créditos", { ko: "엔딩 건너뛰기", tr: "Jeneriği atla", hi: "क्रेडिट्स स्किप करें", vi: "Bỏ qua kết thúc", zh: "跳过片尾" }],
    ["Créditos saltados", { ko: "엔딩 건너뜀", tr: "Jenerik atlandı", hi: "क्रेडिट्स स्किप किए गए", vi: "Đã bỏ qua kết thúc", zh: "已跳过片尾" }],
    ["Activar subtítulos", { ko: "자막 켜기", tr: "Altyazıları aç", hi: "सबटाइटल चालू करें", vi: "Bật phụ đề", zh: "开启字幕" }],
    ["No se pudieron cargar los subtítulos", { ko: "자막을 불러올 수 없습니다", tr: "Altyazılar yüklenemedi", hi: "सबटाइटल लोड नहीं हो सके", vi: "Không thể tải phụ đề", zh: "无法加载字幕" }],
    ["Al final del episodio", { ko: "에피소드 종료 시", tr: "Bölüm sonunda", hi: "एपिसोड के अंत में", vi: "Hết tập này", zh: "本集结束时" }],
    ["Se detendrá al final del episodio", { ko: "이 에피소드가 끝나면 멈춥니다", tr: "Bölüm sonunda duracak", hi: "एपिसोड के अंत में रुक जाएगा", vi: "Sẽ dừng khi hết tập", zh: "将在本集结束后停止" }],
    ["Temporizador desactivado", { ko: "취침 타이머 꺼짐", tr: "Zamanlayıcı kapalı", hi: "टाइमर बंद", vi: "Đã tắt hẹn giờ", zh: "定时关闭已关闭" }],
    ["Temporizador: reproducción detenida", { ko: "타이머: 재생 중지됨", tr: "Zamanlayıcı: oynatma durduruldu", hi: "टाइमर: प्लेबैक रोका गया", vi: "Hẹn giờ: đã dừng phát", zh: "定时器：已停止播放" }],
    ["Temporizador: reproducción en pausa", { ko: "타이머: 재생 일시정지됨", tr: "Zamanlayıcı: oynatma duraklatıldı", hi: "टाइमर: प्लेबैक रोका गया", vi: "Hẹn giờ: đã tạm dừng", zh: "定时器：已暂停播放" }],
    ["Volviendo al audio principal", { ko: "기본 오디오로 전환 중", tr: "Ana sese dönülüyor", hi: "मुख्य ऑडियो पर लौट रहे हैं", vi: "Đang quay lại âm thanh chính", zh: "正在切回主音轨" }],
    ["Pantalla completa no disponible.", { ko: "전체 화면을 사용할 수 없습니다.", tr: "Tam ekran kullanılamıyor.", hi: "फ़ुलस्क्रीन उपलब्ध नहीं है।", vi: "Không hỗ trợ toàn màn hình.", zh: "无法使用全屏模式。" }],
    ["Salir de pantalla completa", { ko: "전체 화면 종료", tr: "Tam ekrandan çık", hi: "फ़ुलस्क्रीन बंद करें", vi: "Thoát toàn màn hình", zh: "退出全屏" }],
    ["Capítulos del episodio", { ko: "에피소드 챕터", tr: "Bölüm kısımları", hi: "एपिसोड अध्याय", vi: "Chương của tập", zh: "剧集章节" }],
    ["Si los subtítulos llegan tarde, usa −; si se adelantan, +. Se guarda para este episodio.", { ko: "자막이 느리면 −, 빠르면 +를 사용하세요. 이 에피소드에 저장됩니다.", tr: "Altyazı geç kalıyorsa −, öndeyse + kullan. Bu bölüm için kaydedilir.", hi: "यदि सबटाइटल देर से हों तो −, जल्दी हों तो + दबाएं। इस एपिसोड के लिए सहेजा जाएगा।", vi: "Nếu phụ đề chậm dùng −; nếu nhanh dùng +. Lưu cho tập này.", zh: "字幕偏慢请点 −，偏快请点 +，仅为本集保存。" }],
    ["No se pudo guardar.", { ko: "저장할 수 없습니다.", tr: "Kaydedilemedi.", hi: "सहेजा नहीं जा सका।", vi: "Không thể lưu.", zh: "保存失败。" }],
    ["Escríbenos desde Ajustes → Ayuda", { ko: "설정 → 도움말에서 문의해 주세요", tr: "Ayarlar → Yardım üzerinden bize yaz", hi: "सेटिंग्स → सहायता से हमें लिखें", vi: "Liên hệ qua Cài đặt → Trợ giúp", zh: "请在 设置 → 帮助 中联系我们" }],
    ["Cast solo disponible en la app de Android", { ko: "전송 기능은 Android 앱에서만 지원됩니다", tr: "Yansıtma yalnızca Android uygulamasında kullanılabilir", hi: "कास्ट केवल Android ऐप में उपलब्ध है", vi: "Truyền phát chỉ có trên ứng dụng Android", zh: "投屏仅在 Android 应用中可用" }],
    ["Este dispositivo no permite amplificar el volumen", { ko: "이 기기는 볼륨 증폭을 지원하지 않습니다", tr: "Bu cihaz ses yükseltmeyi desteklemiyor", hi: "यह डिवाइस वॉल्यूम बूस्ट सपोर्ट नहीं करता", vi: "Thiết bị này không hỗ trợ khuếch đại âm lượng", zh: "此设备不支持音量增强" }],
    ["Este episodio no tiene subtítulos en español", { ko: "이 에피소드에는 스페인어 자막이 없습니다", tr: "Bu bölümde İspanyolca altyazı yok", hi: "इस एपिसोड में स्पेनिश सबटाइटल नहीं हैं", vi: "Tập này không có phụ đề tiếng Tây Ban Nha", zh: "本集无西班牙语字幕" }],
    ["El subtítulo no trae líneas", { ko: "자막 내용이 비어 있습니다", tr: "Altyazı dosyası boş", hi: "सबटाइटल फ़ाइल खाली है", vi: "Tệp phụ đề trống", zh: "字幕文件为空" }],
    ["Los subtítulos externos no responden", { ko: "외부 자막 서버가 응답하지 않습니다", tr: "Harici altyazılar yanıt vermiyor", hi: "बाहरी सबटाइटल जवाब नहीं दे रहे हैं", vi: "Phụ đề ngoài không phản hồi", zh: "外部字幕服务无响应" }],
    ["Coreano", { ko: "한국어", tr: "Korece", hi: "कोरियाई", vi: "Tiếng Hàn", zh: "韩语" }],
    ["Novela ligera", { ko: "라이트 노벨", tr: "Hafif Roman", hi: "लाइट नॉवेल", vi: "Light novel", zh: "轻小说" }],
    ["Brillo", { ko: "밝기", tr: "Parlaklık", hi: "ब्राइटनेस", vi: "Độ sáng", zh: "亮度" }],
    ["Volumen", { ko: "음량", tr: "Ses", hi: "वॉल्यूम", vi: "Âm lượng", zh: "音量" }],
    ["Intro saltada", { ko: "오프닝 건너뜀", tr: "Giriş atlandı", hi: "इंट्रो स्किप किया गया", vi: "Đã bỏ qua mở đầu", zh: "已跳过片头" }],
    ["Volver a la serie", { ko: "시리즈로 돌아가기", tr: "Diziye dön", hi: "सीरीज़ पर वापस जाएँ", vi: "Quay lại bộ phim", zh: "返回剧集" }],
    ["Sincronizar ahora", { ko: "지금 동기화", tr: "Şimdi senkronize et", hi: "अभी सिंक करें", vi: "Đồng bộ ngay", zh: "立即同步" }],
    ["Desconectar", { ko: "연결 해제", tr: "Bağlantıyı kes", hi: "डिस्कनेक्ट करें", vi: "Ngắt kết nối", zh: "断开连接" }],
    ["Usuario de MyAnimeList", { ko: "MyAnimeList 사용자 이름", tr: "MyAnimeList kullanıcı adı", hi: "MyAnimeList यूज़रनेम", vi: "Tên người dùng MyAnimeList", zh: "MyAnimeList 用户名" }],
    ["Enviar progreso automáticamente a MAL", { ko: "MAL에 시청 진행 자동 동기화", tr: "İlerlemeyi MAL’e otomatik gönder", hi: "MAL पर प्रगति ऑटो-सिंक करें", vi: "Tự động gửi tiến độ lên MAL", zh: "自动同步观看进度到 MAL" }],
    ["Enviar progreso automáticamente a SIMKL", { ko: "SIMKL에 시청 기록 자동 동기화", tr: "İlerlemeyi SIMKL’e otomatik gönder", hi: "SIMKL पर प्रगति ऑटो-सिंक करें", vi: "Tự động gửi tiến độ lên SIMKL", zh: "自动同步观看进度到 SIMKL" }],
    ["Sincroniza tu historial y progreso de Anime, Películas y Series con tu cuenta de SIMKL.", { ko: "SIMKL 계정으로 애니, 영화, TV 시리즈 시청 기록과 진행 상황을 동기화합니다.", tr: "Anime, Film ve Dizi izleme geçmişinizi SIMKL hesabınızla senkronize edin.", hi: "अपने SIMKL खाते से एनीमे, फ़िल्मों और टीवी शो का इतिहास और प्रगति सिंक करें।", vi: "Đồng bộ lịch sử và tiến độ Anime, Phim lẻ và Phim bộ với tài khoản SIMKL.", zh: "将你的动漫、电影和剧集观看记录同步到 SIMKL 账号。" }],
    ["Desliza izquierda para brillo, derecha para volumen o mantén pulsado para velocidad 2×.", { ko: "왼쪽 스와이프로 밝기, 오른쪽으로 음량 조절, 길게 눌러 2배속 재생.", tr: "Parlaklık için sola, ses için sağa kaydırın veya 2× hız için basılı tutun.", hi: "ब्राइटनेस के लिए बाएँ, वॉल्यूम के लिए दाएँ स्वाइप करें या 2× स्पीड के लिए दबाए रखें।", vi: "Vuốt trái chỉnh độ sáng, phải chỉnh âm lượng hoặc nhấn giữ để tua 2×.", zh: "左侧滑动调节亮度，右侧滑动调节音量，长按开启 2 倍速。" }],
    ["Minimiza el vídeo en una ventana flotante al salir al inicio mientras reproduce.", { ko: "재생 중 홈으로 이동하면 자동으로 플로팅 창으로 전환합니다.", tr: "Oynatırken ana ekrana dönüldüğünde videoyu küçük pencereye alır.", hi: "वीडियो चलते समय होम जाने पर अपने-आप फ़्लोटिंग विंडो में खुलता है।", vi: "Thu nhỏ video thành cửa sổ nổi khi thoát ra màn hình chính.", zh: "返回主界面时自动将视频缩小为悬浮画中画窗口。" }],
    ["Salta la apertura y el cierre en cuanto aparecen.", { ko: "오프닝과 엔딩이 시작되면 자동으로 건너뜁니다.", tr: "Açılış ve kapanış jeneriklerini başlar başlamaz atlar.", hi: "ओपनिंग और एंडिंग शुरू होते ही अपने-आप स्किप करता है।", vi: "Tự động bỏ qua phần mở đầu và kết thúc khi xuất hiện.", zh: "片头和片尾出现时自动跳过。" }],
    ["Series y películas turcas con subtítulos en HD y Full HD", { ko: "HD/Full HD 자막이 포함된 터키 드라마 및 영화", tr: "HD ve Full HD altyazılı Türk dizileri ve filmleri", hi: "HD और Full HD सबटाइटल्स के साथ तुर्की टीवी शो और फ़िल्में", vi: "Phim bộ và phim lẻ Thổ Nhĩ Kỳ có phụ đề HD & Full HD", zh: "高清与全高清带字幕土耳其剧集与电影" }],
    ["Enviar mis cambios", { ko: "내 기록 보내기", tr: "Değişikliklerimi gönder", hi: "मेरे बदलाव भेजें", vi: "Đẩy thay đổi của tôi", zh: "推送我的更改" }],
    ["Traer sus cambios", { ko: "외부 기록 가져오기", tr: "Değişiklikleri al", hi: "उनके बदलाव लाएँ", vi: "Lấy thay đổi về", zh: "拉取远程更改" }],
    ["Reglas de sincronización", { ko: "동기화 설정", tr: "Senkronizasyon ayarları", hi: "सिंक नियम", vi: "Quy tắc đồng bộ", zh: "同步规则" }],
    ["Actividad reciente", { ko: "최근 활동", tr: "Son etkinlikler", hi: "हाल की गतिविधि", vi: "Hoạt động gần đây", zh: "最近动态" }],
    ["Más series turcas", { ko: "더 많은 터키 드라마", tr: "Daha fazla Türk dizisi", hi: "और तुर्की सीरीज़", vi: "Thêm phim Thổ Nhĩ Kỳ", zh: "更多土耳其剧集" }],
    ["Fuentes y add-ons", { ko: "소스 및 애드온", tr: "Kaynaklar ve eklentiler", hi: "स्रोत और ऐड-ऑन", vi: "Nguồn & Tiện ích", zh: "片源与插件" }],
    ["Privada · Solo app", { ko: "비공개 · 앱 전용", tr: "Özel · Sadece uygulama", hi: "निजी · केवल ऐप", vi: "Riêng tư · Chỉ trong app", zh: "私有 · 仅限本应用" }],
    ["Importar add-on de RE:OTAKU Add-on / Extensión", { ko: "RE:OTAKU Add-on 애드온 / 확장 가져오기", tr: "RE:OTAKU Add-on eklentisi / Uzantı içe aktar", hi: "RE:OTAKU Add-on ऐड-ऑन / एक्सटेंशन आयात करें", vi: "Nhập add-on RE:OTAKU Add-on / Tiện ích", zh: "导入 RE:OTAKU Add-on 插件 / 扩展" }],
    ["Importar", { ko: "가져오기", tr: "İçe aktar", hi: "आयात करें", vi: "Nhập", zh: "导入" }],
    ["Reconectar AniList", { ko: "AniList 다시 연결", tr: "AniList'i yeniden bağla", hi: "AniList फिर से जोड़ें", vi: "Kết nối lại AniList", zh: "重新连接 AniList" }],
    ["Hardsub activado", { ko: "하드섭 켜짐", tr: "Gömülü altyazı açık", hi: "हार्डसब चालू", vi: "Hardsub đang bật", zh: "硬字幕已开启" }],
    ["Hardsub desactivado", { ko: "하드섭 꺼짐", tr: "Gömülü altyazı kapalı", hi: "हार्डसब बंद", vi: "Hardsub đã tắt", zh: "硬字幕已关闭" }],
    ["Traducir subtítulos", { ko: "자막 번역", tr: "Altyazıları çevir", hi: "सबटाइटल अनुवाद करें", vi: "Dịch phụ đề tự động", zh: "自动翻译字幕" }],
    ["Todos los idiomas", { ko: "모든 언어", tr: "Tüm diller", hi: "सभी भाषाएँ", vi: "Tất cả ngôn ngữ", zh: "所有语言" }],
    ["Sin subtítulos", { ko: "자막 없음", tr: "Altyazı yok", hi: "सबटाइटल नहीं", vi: "Tắt phụ đề", zh: "关闭字幕" }],
    ["Activados", { ko: "켜짐", tr: "Açık", hi: "चालू", vi: "Đang bật", zh: "已开启" }],
    ["Activado", { ko: "켜짐", tr: "Açık", hi: "चालू", vi: "Bật", zh: "已开启" }],
    ["Desactivado", { ko: "꺼짐", tr: "Kapalı", hi: "बंद", vi: "Tắt", zh: "已关闭" }],
    ["Automática", { ko: "자동", tr: "Otomatik", hi: "ऑटो", vi: "Tự động", zh: "自动" }],
    ["Original", { ko: "원본", tr: "Orijinal", hi: "मूल", vi: "Bản gốc", zh: "原声" }],
    ["Sincronización", { ko: "동기화", tr: "Senkronizasyon", hi: "सिंक", vi: "Đồng bộ phụ đề", zh: "字幕同步" }],
    ["Restablecer", { ko: "초기화", tr: "Sıfırla", hi: "रीसेट करें", vi: "Đặt lại", zh: "重置" }],
    ["Tamaño", { ko: "크기", tr: "Boyut", hi: "आकार", vi: "Cỡ chữ", zh: "大小" }],
    ["Pequeño", { ko: "작게", tr: "Küçük", hi: "छोटा", vi: "Nhỏ", zh: "小" }],
    ["Grande", { ko: "크게", tr: "Büyük", hi: "बड़ा", vi: "Lớn", zh: "大" }],
    ["Enorme", { ko: "매우 크게", tr: "Çok büyük", hi: "बहुत बड़ा", vi: "Rất lớn", zh: "特大" }],
    ["Color", { ko: "색상", tr: "Renk", hi: "रंग", vi: "Màu sắc", zh: "颜色" }],
    ["Blanco", { ko: "흰색", tr: "Beyaz", hi: "सफ़ेद", vi: "Trắng", zh: "白色" }],
    ["Amarillo", { ko: "노란색", tr: "Sarı", hi: "पीला", vi: "Vàng", zh: "黄色" }],
    ["Cian", { ko: "청록색", tr: "Camgöbeği", hi: "सियान", vi: "Xanh lơ", zh: "青色" }],
    ["Verde", { ko: "초록색", tr: "Yeşil", hi: "हरा", vi: "Xanh lá", zh: "绿色" }],
    ["Borde", { ko: "테두리", tr: "Kenarlık", hi: "बॉर्डर", vi: "Viền chữ", zh: "描边" }],
    ["Contorno", { ko: "외곽선", tr: "Dış çizgi", hi: "आउटलाइन", vi: "Viền", zh: "轮廓" }],
    ["Sombra", { ko: "그림자", tr: "Gölge", hi: "छाया", vi: "Đổ bóng", zh: "阴影" }],
    ["Caja", { ko: "상자", tr: "Kutu", hi: "बॉक्स", vi: "Nền hộp", zh: "背景框" }],
    ["Fondo", { ko: "배경", tr: "Arka plan", hi: "पृष्ठभूमि", vi: "Nền", zh: "背景" }],
    ["Posición", { ko: "위치", tr: "Konum", hi: "स्थिति", vi: "Vị trí", zh: "位置" }],
    ["Abajo", { ko: "아래", tr: "Alt", hi: "नीचे", vi: "Dưới", zh: "底部" }],
    ["Más alta", { ko: "높게", tr: "Daha yüksek", hi: "ऊपर की ओर", vi: "Cao hơn", zh: "较高" }],
    ["Arriba", { ko: "위", tr: "Üst", hi: "ऊपर", vi: "Trên", zh: "顶部" }],
    ["Letra en negrita", { ko: "굵은 글씨", tr: "Kalın yazı", hi: "बोल्ड फ़ॉन्ट", vi: "Chữ đậm", zh: "粗体字" }],
    ["Reproducción automática", { ko: "자동 재생", tr: "Otomatik oynat", hi: "ऑटोप्ले", vi: "Tự động phát tập tiếp theo", zh: "自动连播" }],
    ["Siguiente episodio", { ko: "다음 에피소드", tr: "Sonraki bölüm", hi: "अगला एपिसोड", vi: "Tập tiếp theo", zh: "下一集" }],
    ["Este episodio no tiene subtítulos en tu idioma", { ko: "이 에피소드에는 선택한 언어의 자막이 없습니다", tr: "Bu bölümde dilinde altyazı yok", hi: "इस एपिसोड के लिए आपकी भाषा में सबटाइटल नहीं हैं", vi: "Tập này chưa có phụ đề cho ngôn ngữ của bạn", zh: "本集暂无您语言的字幕" }],
    ["Buscando en ReotakuSubtitles…", { ko: "ReotakuSubtitles 검색 중…", tr: "ReotakuSubtitles aranıyor…", hi: "ReotakuSubtitles पर खोज रहे हैं…", vi: "Đang tìm trên ReotakuSubtitles…", zh: "正在搜索 ReotakuSubtitles…" }],
    ["Animación", { ko: "애니메이션", tr: "Animasyon", hi: "एनीमेशन", vi: "Hoạt hình", zh: "动画" }],
    ["Documental", { ko: "다큐멘터리", tr: "Belgesel", hi: "डॉक्यूमेंट्री", vi: "Tài liệu", zh: "纪录片" }],
    ["Disponible", { ko: "시청 가능", tr: "Mevcut", hi: "उपलब्ध", vi: "Khả dụng", zh: "可观看" }],
    ["Estrenada", { ko: "개봉됨", tr: "Yayınlandı", hi: "रिलीज़", vi: "Đã phát hành", zh: "已上映" }],
    ["Finalizada", { ko: "완결", tr: "Tamamlandı", hi: "समाप्त", vi: "Đã hoàn thành", zh: "已完结" }],
    ["En emisión", { ko: "방영 중", tr: "Yayında", hi: "प्रसारित हो रहा है", vi: "Đang phát sóng", zh: "连载中" }],
    ["Verificación de edad requerida", { ko: "연령 확인 필요", tr: "Yaş doğrulaması gerekli", hi: "आयु सत्यापन आवश्यक", vi: "Yêu cầu xác minh độ tuổi", zh: "需要年龄验证" }],
    ["Soy mayor de 18 años · Entrar", { ko: "만 18세 이상입니다 · 입장", tr: "18 yaşından büyüğüm · Gir", hi: "मेरी आयु 18+ है · प्रवेश करें", vi: "Tôi đủ 18 tuổi · Vào", zh: "我已满18岁 · 进入" }],
    ["Volver al inicio", { ko: "홈으로 돌아가기", tr: "Ana sayfaya dön", hi: "होम पर वापस जाएँ", vi: "Về trang chủ", zh: "返回首页" }],
    ["Buscar en Hentai", { ko: "성인 애니 검색", tr: "Hentai ara", hi: "हेंताई में खोजें", vi: "Tìm kiếm Hentai", zh: "搜索里番" }],
    ["Salir", { ko: "나가기", tr: "Çık", hi: "बाहर निकलें", vi: "Thoát", zh: "退出" }],
    ["Elige tu idioma", { ko: "언어 선택", tr: "Dilini seç", hi: "अपनी भाषा चुनें", vi: "Chọn ngôn ngữ của bạn", zh: "选择您的语言" }],
    ["Continuar", { ko: "계속", tr: "Devam et", hi: "जारी रखें", vi: "Tiếp tục", zh: "继续" }],
    ["Empezar", { ko: "시작하기", tr: "Başla", hi: "शुरू करें", vi: "Bắt đầu", zh: "开始" }],
    ["Ya tengo cuenta", { ko: "이미 계정이 있어요", tr: "Zaten hesabım var", hi: "मेरा पहले से खाता है", vi: "Tôi đã có tài khoản", zh: "已有账号" }],
    ["Atrás", { ko: "뒤로", tr: "Geri", hi: "पीछे", vi: "Quay lại", zh: "返回" }],
    ["Ahora no", { ko: "나중에", tr: "Şimdi değil", hi: "अभी नहीं", vi: "Để sau", zh: "暂不" }],
    ["Terminar", { ko: "완료", tr: "Bitir", hi: "समाप्त करें", vi: "Hoàn tất", zh: "完成" }],
    ["descargas", { ko: "다운로드", tr: "indirme", hi: "डाउनलोड", vi: "lượt tải", zh: "次下载" }],
    ["vistos", { ko: "시청 완료", tr: "izlendi", hi: "देखे गए", vi: "đã xem", zh: "已看" }],
    ["títulos", { ko: "작품", tr: "yapım", hi: "शीर्षक", vi: "tác phẩm", zh: "部作品" }],
    ["Formato", { ko: "형식", tr: "Biçim", hi: "फ़ॉर्मेट", vi: "Định dạng", zh: "格式" }],
    ["Tipo", { ko: "유형", tr: "Tür", hi: "प्रकार", vi: "Loại", zh: "类型" }],
    ["Compartir", { ko: "공유", tr: "Paylaş", hi: "शेयर करें", vi: "Chia sẻ", zh: "分享" }],
    ["Tráiler", { ko: "예고편", tr: "Fragman", hi: "ट्रेलर", vi: "Trailer", zh: "预告片" }],
    ["Verano", { ko: "여름", tr: "Yaz", hi: "गर्मी", vi: "Mùa hè", zh: "夏季" }],
    ["Otoño", { ko: "가을", tr: "Sonbahar", hi: "शरद", vi: "Mùa thu", zh: "秋季" }],
    ["Invierno", { ko: "겨울", tr: "Kış", hi: "सर्दी", vi: "Mùa đông", zh: "冬季" }],
    ["Primavera", { ko: "봄", tr: "İlkbahar", hi: "वसंत", vi: "Mùa xuân", zh: "春季" }],
    ["Nivel", { ko: "레벨", tr: "Seviye", hi: "लेवल", vi: "Cấp", zh: "等级" }],
    ["Se unió en", { ko: "가입일", tr: "Katılım", hi: "शामिल हुए", vi: "Tham gia vào", zh: "加入于" }],
    ["Continuar episodio", { ko: "에피소드 이어보기", tr: "Bölüme devam et", hi: "एपिसोड जारी रखें", vi: "Tiếp tục tập", zh: "继续第" }],
    ["Esta semana", { ko: "이번 주", tr: "Bu hafta", hi: "इस सप्ताह", vi: "Tuần này", zh: "本周" }],
    ["Ver en grupo", { ko: "같이 보기", tr: "Birlikte izle", hi: "साथ देखें", vi: "Xem chung", zh: "一起看" }],
    ["Novedades de temporada", { ko: "시즌 신작", tr: "Sezon yenileri", hi: "सीज़न की नई रिलीज़", vi: "Mới mùa này", zh: "本季新番" }],
    ["Estrenos de temporada", { ko: "시즌 첫 방송", tr: "Sezon prömiyerleri", hi: "सीज़न प्रीमियर", vi: "Mới mùa này", zh: "本季新番" }],
    ["Joyas ocultas", { ko: "숨은 명작", tr: "Gizli hazineler", hi: "छिपे रत्न", vi: "Tuyệt phẩm ẩn giấu", zh: "冷门佳作" }],
    ["Para maratonear el fin de semana", { ko: "주말 정주행 추천", tr: "Hafta sonu maratonu", hi: "वीकेंड बिंज के लिए", vi: "Cày phim cuối tuần", zh: "周末连看" }],
    ["Clásicos de siempre", { ko: "영원한 명작", tr: "Tüm zamanların klasikleri", hi: "सदाबहार क्लासिक्स", vi: "Kinh điển mọi thời đại", zh: "永恒经典" }],
    ["Clásicos", { ko: "클래식", tr: "Klasikler", hi: "क्लासिक्स", vi: "Kinh điển", zh: "经典" }],
    ["La app", { ko: "앱", tr: "Uygulama", hi: "ऐप", vi: "Ứng dụng", zh: "应用" }],
    ["Negro", { ko: "검정", tr: "Siyah", hi: "काला", vi: "Đen", zh: "纯黑" }],
    ["Oscuro", { ko: "다크", tr: "Koyu", hi: "डार्क", vi: "Tối", zh: "深色" }],
    ["Claro", { ko: "라이트", tr: "Açık", hi: "लाइट", vi: "Sáng", zh: "浅色" }],
    ["Perfil, foto y logros", { ko: "프로필, 사진 및 업적", tr: "Profil, fotoğraf ve başarılar", hi: "प्रोफ़ाइल, फ़ोटो और उपलब्धियाँ", vi: "Hồ sơ, ảnh đại diện và thành tích", zh: "资料、头像与成就" }],
    ["Inicia sesión o crea cuenta", { ko: "로그인 또는 계정 만들기", tr: "Giriş yap veya hesap oluştur", hi: "साइन इन करें या खाता बनाएँ", vi: "Đăng nhập hoặc tạo tài khoản", zh: "登录或注册账号" }],
    ["Iniciar sesión", { ko: "로그인", tr: "Giriş yap", hi: "साइन इन करें", vi: "Đăng nhập", zh: "登录" }],
    ["Saltar intro", { ko: "인트로 건너뛰기", tr: "İntroyu atla", hi: "इंट्रो स्किप करें", vi: "Bỏ qua mở đầu", zh: "跳过片头" }],
    ["Este episodio aún no se ha emitido.", { ko: "이 에피소드는 아직 방영되지 않았습니다.", tr: "Bu bölüm henüz yayınlanmadı.", hi: "यह एपिसोड अभी प्रसारित नहीं हुआ है।", vi: "Tập này chưa phát sóng.", zh: "本集尚未播出。" }],
    ["Subtítulos en inglés (respaldo)", { ko: "영어 자막 (대체)", tr: "İngilizce altyazı (yedek)", hi: "अंग्रेज़ी सबटाइटल (बैकअप)", vi: "Phụ đề tiếng Anh (dự phòng)", zh: "英文字幕（备用）" }],
    ["Auto-traduciendo subtítulos…", { ko: "자막 자동 번역 중…", tr: "Altyazılar otomatik çevriliyor…", hi: "सबटाइटल ऑटो-अनुवाद हो रहे हैं…", vi: "Đang tự động dịch phụ đề…", zh: "正在自动翻译字幕…" }],
    ["Ahorro de datos", { ko: "데이터 절약", tr: "Veri tasarrufu", hi: "डेटा सेवर", vi: "Tiết kiệm dữ liệu", zh: "省流量模式" }],
    ["Mantiene Auto en 720p o menos", { ko: "자동 화질을 720p 이하로 유지", tr: "Otomatik kaliteyi 720p veya altında tutar", hi: "ऑटो को 720p या उससे कम रखता है", vi: "Giữ Tự động ở mức 720p trở xuống", zh: "自动画质最高 720p" }],
    ["Alta definición", { ko: "고화질 (HD)", tr: "Yüksek çözünürlük", hi: "हाई डेफ़िनिशन", vi: "Độ phân giải cao", zh: "高清" }],
    ["Estándar", { ko: "표준 화질", tr: "Standart", hi: "स्टैंडर्ड", vi: "Tiêu chuẩn", zh: "标清" }],
    ["Se ajusta a tu conexión", { ko: "연결 속도에 자동 맞춤", tr: "Bağlantına göre ayarlanır", hi: "आपके कनेक्शन के अनुसार समायोजित होता है", vi: "Tự động theo tốc độ mạng", zh: "根据网络自动调整" }],
    ["Japonés (Original)", { ko: "일본어 (원어)", tr: "Japonca (Orijinal)", hi: "जापानी (मूल)", vi: "Tiếng Nhật (Gốc)", zh: "日语（原声）" }],
    ["Inglés (Dub)", { ko: "영어 (더빙)", tr: "İngilizce (Dublaj)", hi: "अंग्रेज़ी (डब)", vi: "Tiếng Anh (Lồng tiếng)", zh: "英语（配音）" }],
    ["Preparando transmisión…", { ko: "스트림 준비 중…", tr: "Yayın hazırlanıyor…", hi: "स्ट्रीम तैयार हो रही है…", vi: "Đang chuẩn bị phát…", zh: "正在准备播放…" }],
    ["Conectando…", { ko: "연결 중…", tr: "Bağlanıyor…", hi: "कनेक्ट हो रहा है…", vi: "Đang kết nối…", zh: "正在连接…" }],
    ["Iniciando reproducción…", { ko: "재생 시작 중…", tr: "Oynatma başlatılıyor…", hi: "प्लेबैक शुरू हो रहा है…", vi: "Đang bắt đầu phát…", zh: "正在开始播放…" }],
    ["Português (Brasil) Dub", { ko: "포르투갈어(브라질) 더빙", tr: "Portekizce (Brezilya) Dublaj", hi: "पुर्तगाली (ब्राज़ील) डब", vi: "Lồng tiếng Bồ Đào Nha (Brazil)", zh: "巴西葡萄牙语配音" }],
    ["Doblaje al portugués de Brasil (Dublado) integrado como pista de audio extra en el reproductor de anime.", { ko: "애니 플레이어의 추가 오디오 트랙으로 브라질 포르투갈어 더빙 내장.", tr: "Anime oynatıcısında ek ses parçası olarak Brezilya Portekizcesi dublajı yerleşik.", hi: "एनीमे प्लेयर में अतिरिक्त ऑडियो ट्रैक के रूप में ब्राज़ीलियाई पुर्तगाली डब शामिल।", vi: "Tích hợp lồng tiếng Bồ Đào Nha (Brazil) làm kênh âm thanh bổ sung trong trình phát anime.", zh: "内置巴西葡萄牙语配音作为动漫播放器的附加音轨。" }],
    ["No disponible en Portugués (Brasil) para este episodio", { ko: "이 에피소드에는 포르투갈어(브라질) 더빙이 없습니다", tr: "Bu bölüm için Portekizce (Brezilya) mevcut değil", hi: "इस एपिसोड के लिए पुर्तगाली (ब्राज़ील) उपलब्ध नहीं है", vi: "Chưa có lồng tiếng Bồ Đào Nha (Brazil) cho tập này", zh: "本集暂不支持巴西葡萄牙语配音" }],
    ["Doblaje en Portugués (Brasil) activado", { ko: "포르투갈어(브라질) 더빙 켜짐", tr: "Portekizce (Brezilya) dublajı etkin", hi: "पुर्तगाली (ब्राज़ील) डब चालू", vi: "Đã bật lồng tiếng Bồ Đào Nha (Brazil)", zh: "已启用巴西葡萄牙语配音" }],
    ["Doblaje en Portugués (Brasil) desactivado", { ko: "포르투갈어(브라질) 더빙 꺼짐", tr: "Portekizce (Brezilya) dublajı devre dışı", hi: "पुर्तगाली (ब्राज़ील) डब बंद", vi: "Đã tắt lồng tiếng Bồ Đào Nha (Brazil)", zh: "已关闭巴西葡萄牙语配音" }],
    ["Título aleatorio", { ko: "랜덤 작품", tr: "Rastgele yapım", hi: "रैंडम टाइटल", vi: "Tựa ngẫu nhiên", zh: "随机作品" }],
    ["Pedir un título", { ko: "작품 요청", tr: "Yapım iste", hi: "टाइटल का अनुरोध करें", vi: "Yêu cầu tựa phim", zh: "求片" }],
    ["Anime, cine y series en 4K/HD", { ko: "4K/HD 애니·영화·시리즈", tr: "4K/HD anime, film ve dizi", hi: "4K/HD में एनीमे, फ़िल्में और सीरीज़", vi: "Anime, phim lẻ và phim bộ 4K/HD", zh: "4K/HD 动漫、电影和剧集" }],
    ["Personaliza tu perfil en RE:OTAKU", { ko: "RE:OTAKU 프로필 꾸미기", tr: "RE:OTAKU profilini özelleştir", hi: "RE:OTAKU पर अपनी प्रोफ़ाइल बनाएं", vi: "Tùy chỉnh hồ sơ trên RE:OTAKU", zh: "在 RE:OTAKU 自定义你的资料" }],
    ["Inglés (Original)", { ko: "영어 (원어)", tr: "İngilizce (Orijinal)", hi: "अंग्रेज़ी (मूल)", vi: "Tiếng Anh (Gốc)", zh: "英语（原声）" }],
    ["Japonés (Sub)", { ko: "일본어 (자막)", tr: "Japonca (Altyazılı)", hi: "जापानी (सब)", vi: "Tiếng Nhật (Phụ đề)", zh: "日语（字幕）" }],
    ["Serie turca", { ko: "터키 드라마", tr: "Türk dizisi", hi: "तुर्की सीरीज़", vi: "Phim Thổ Nhĩ Kỳ", zh: "土耳其剧" }],
    ["Serie", { ko: "시리즈", tr: "Dizi", hi: "सीरीज़", vi: "Phim bộ", zh: "剧集" }],
    ["Próxima temporada", { ko: "다음 시즌", tr: "Sonraki sezon", hi: "अगला सीज़न", vi: "Mùa tiếp theo", zh: "下一季" }],
    ["Similares", { ko: "비슷한 작품", tr: "Benzerleri", hi: "मिलते-जुलते", vi: "Tương tự", zh: "类似作品" }],
    ["Orden de visualización", { ko: "시청 순서", tr: "İzleme sırası", hi: "देखने का क्रम", vi: "Thứ tự xem", zh: "观看顺序" }],
    ["Orden de la saga", { ko: "시리즈 순서", tr: "Seri sırası", hi: "सागा का क्रम", vi: "Thứ tự loạt phim", zh: "系列顺序" }],
    ["Actual", { ko: "현재", tr: "Şu an", hi: "मौजूदा", vi: "Hiện tại", zh: "当前" }],
    ["Empezar desde #1", { ko: "1편부터 시작", tr: "1. yapımdan başla", hi: "#1 से शुरू करें", vi: "Bắt đầu từ #1", zh: "从第 1 部开始" }],
    ["Nada encontrado con ese nombre.", { ko: "해당 이름으로 찾은 결과가 없습니다.", tr: "Bu adla bir şey bulunamadı.", hi: "इस नाम से कुछ नहीं मिला।", vi: "Không tìm thấy gì với tên này.", zh: "没有找到这个名称的内容。" }],
    ["Sagas", { ko: "시리즈 모음", tr: "Seriler", hi: "सागा", vi: "Loạt phim", zh: "系列合集" }],
    ["Sin censura", { ko: "무삭제", tr: "Sansürsüz", hi: "बिना सेंसर", vi: "Không che", zh: "无删减" }],
    ["Sagas y Colecciones", { ko: "시리즈 & 컬렉션", tr: "Seriler ve Koleksiyonlar", hi: "सागा और कलेक्शन", vi: "Loạt phim & Bộ sưu tập", zh: "系列与合集" }],
    ["Sagas de Cine", { ko: "영화 시리즈", tr: "Film Serileri", hi: "फ़िल्म सागा", vi: "Loạt phim điện ảnh", zh: "电影系列" }],
    ["Todas las Sagas", { ko: "모든 시리즈", tr: "Tüm Seriler", hi: "सभी सागा", vi: "Tất cả loạt phim", zh: "全部系列" }],
    ["Orden cronológico", { ko: "시간순", tr: "Kronolojik sıra", hi: "कालक्रम", vi: "Thứ tự thời gian", zh: "时间顺序" }],
    ["18+ (Aislado)", { ko: "18+ (분리됨)", tr: "18+ (Ayrı)", hi: "18+ (अलग)", vi: "18+ (Tách riêng)", zh: "18+（隔离）" }],
    ["Anime top", { ko: "인기 애니", tr: "En iyi anime", hi: "टॉप एनीमे", vi: "Anime hàng đầu", zh: "热门动漫" }],
    ["Corto", { ko: "단편", tr: "Kısa", hi: "शॉर्ट", vi: "Ngắn", zh: "短片" }],
    ["4K UHD Cinema", { ko: "4K UHD 시네마", tr: "4K UHD Sinema", hi: "4K UHD सिनेमा", vi: "Rạp 4K UHD", zh: "4K UHD 影院" }],
    ["Obsidian Cinema · Tema y color", { ko: "Obsidian Cinema · 테마 및 색상", tr: "Obsidian Cinema · Tema ve renk", hi: "Obsidian Cinema · थीम और रंग", vi: "Obsidian Cinema · Chủ đề và màu sắc", zh: "Obsidian Cinema · 主题与颜色" }],
    ["4K · Calidad · Audio · Precarga", { ko: "4K · 화질 · 오디오 · 미리 로드", tr: "4K · Kalite · Ses · Ön yükleme", hi: "4K · क्वालिटी · ऑडियो · प्रीलोड", vi: "4K · Chất lượng · Âm thanh · Tải trước", zh: "4K · 画质 · 音频 · 预加载" }],
    ["Hardsubs · 12 idiomas · Vista previa", { ko: "하드섭 · 12개 언어 · 미리보기", tr: "Gömülü altyazı · 12 dil · Önizleme", hi: "हार्डसब · 12 भाषाएँ · प्रीव्यू", vi: "Phụ đề cứng · 12 ngôn ngữ · Xem trước", zh: "硬字幕 · 12 种语言 · 预览" }],
    ["Ligero · Anti-lag activo", { ko: "라이트 · 렉 방지 켜짐", tr: "Hafif · Gecikme önleme açık", hi: "लाइट · एंटी-लैग चालू", vi: "Nhẹ · Chống giật đang bật", zh: "轻量 · 防卡顿已开启" }],
    ["60 FPS · Anti-lag y caché", { ko: "60 FPS · 렉 방지 및 캐시", tr: "60 FPS · Gecikme önleme ve önbellek", hi: "60 FPS · एंटी-लैग और कैश", vi: "60 FPS · Chống giật và bộ nhớ đệm", zh: "60 FPS · 防卡顿与缓存" }],
    ["Fuentes integradas · Privacidad", { ko: "내장 소스 · 개인정보", tr: "Yerleşik kaynaklar · Gizlilik", hi: "बिल्ट-इन सोर्स · प्राइवेसी", vi: "Nguồn tích hợp · Quyền riêng tư", zh: "内置来源 · 隐私" }],
    ["Idioma · Sonidos · Mando", { ko: "언어 · 사운드 · 리모컨", tr: "Dil · Sesler · Kumanda", hi: "भाषा · आवाज़ें · रिमोट", vi: "Ngôn ngữ · Âm thanh · Điều khiển", zh: "语言 · 声音 · 遥控器" }],
    ["AniList · MyAnimeList · Historial", { ko: "AniList · MyAnimeList · 기록", tr: "AniList · MyAnimeList · Geçmiş", hi: "AniList · MyAnimeList · हिस्ट्री", vi: "AniList · MyAnimeList · Lịch sử", zh: "AniList · MyAnimeList · 历史记录" }],
    ["Español (España)", { ko: "스페인어 (스페인)", tr: "İspanyolca (İspanya)", hi: "स्पेनिश (स्पेन)", vi: "Tiếng Tây Ban Nha (Tây Ban Nha)", zh: "西班牙语（西班牙）" }],
    ["Ninguna activa", { ko: "활성 없음", tr: "Etkin yok", hi: "कोई सक्रिय नहीं", vi: "Không có nguồn nào bật", zh: "无启用项" }],
    ["Caché", { ko: "캐시", tr: "Önbellek", hi: "कैश", vi: "Bộ nhớ đệm", zh: "缓存" }],
    ["Error DNS", { ko: "DNS 오류", tr: "DNS hatası", hi: "DNS त्रुटि", vi: "Lỗi DNS", zh: "DNS 错误" }],
    ["Español Latino (Dub)", { ko: "라틴 스페인어 (더빙)", tr: "Latin İspanyolcası (Dublaj)", hi: "लैटिन स्पेनिश (डब)", vi: "Tiếng Tây Ban Nha Mỹ Latinh (Lồng tiếng)", zh: "拉美西班牙语（配音）" }],
    ["Español Castellano (Dub)", { ko: "스페인 스페인어 (더빙)", tr: "Kastilya İspanyolcası (Dublaj)", hi: "कैस्टिलियन स्पेनिश (डब)", vi: "Tiếng Tây Ban Nha Castilla (Lồng tiếng)", zh: "卡斯蒂利亚西班牙语（配音）" }],
    ["Português (Brasil) (Dub)", { ko: "브라질 포르투갈어 (더빙)", tr: "Brezilya Portekizcesi (Dublaj)", hi: "ब्राज़ीलियन पुर्तगाली (डब)", vi: "Tiếng Bồ Đào Nha Brazil (Lồng tiếng)", zh: "巴西葡萄牙语（配音）" }],
    ["Hindi (Dub)", { ko: "힌디어 (더빙)", tr: "Hintçe (Dublaj)", hi: "हिंदी (डब)", vi: "Tiếng Hindi (Lồng tiếng)", zh: "印地语（配音）" }],
    ["Desfase de subtítulos", { ko: "자막 싱크", tr: "Altyazı kayması", hi: "सबटाइटल ऑफ़सेट", vi: "Độ lệch phụ đề", zh: "字幕偏移" }],
    ["Fuentes externas activas:", { ko: "활성 외부 소스:", tr: "Etkin harici kaynaklar:", hi: "सक्रिय बाहरी सोर्स:", vi: "Nguồn ngoài đang bật:", zh: "已启用的外部来源：" }],
    ["Subtítulos con Rust WASM O(log n) y caché en disco:", { ko: "Rust WASM O(log n) 자막 및 디스크 캐시:", tr: "Rust WASM O(log n) altyazı ve disk önbelleği:", hi: "Rust WASM O(log n) सबटाइटल और डिस्क कैश:", vi: "Phụ đề Rust WASM O(log n) và bộ nhớ đệm đĩa:", zh: "Rust WASM O(log n) 字幕与磁盘缓存：" }],
    ["La fuente tardó demasiado en responder. Si tu ISP bloquea las fuentes, activa DNS Anti-bloqueo o pulsa Reintentar.", { ko: "소스 응답이 너무 늦습니다. 인터넷 제공업체가 소스를 차단한다면 차단 우회 DNS를 켜거나 다시 시도를 누르세요.", tr: "Kaynak çok geç yanıt verdi. İnternet sağlayıcın kaynakları engelliyorsa Engelleme Karşıtı DNS'i aç veya Tekrar dene'ye bas.", hi: "सोर्स ने जवाब देने में बहुत देर की। अगर आपका ISP सोर्स ब्लॉक करता है, तो एंटी-ब्लॉक DNS चालू करें या फिर से कोशिश करें दबाएँ।", vi: "Nguồn phản hồi quá lâu. Nếu nhà mạng chặn nguồn, hãy bật DNS chống chặn hoặc nhấn Thử lại.", zh: "来源响应超时。如果你的运营商屏蔽了来源，请开启防屏蔽 DNS 或按「重试」。" }],
    ["Demasiadas solicitudes en este momento. Espera unos segundos y pulsa Reintentar.", { ko: "지금 요청이 너무 많습니다. 몇 초 기다린 뒤 다시 시도를 누르세요.", tr: "Şu anda çok fazla istek var. Birkaç saniye bekleyip Tekrar dene'ye bas.", hi: "अभी बहुत ज़्यादा अनुरोध हैं। कुछ सेकंड रुककर फिर से कोशिश करें दबाएँ।", vi: "Hiện có quá nhiều yêu cầu. Hãy đợi vài giây rồi nhấn Thử lại.", zh: "当前请求过多。请稍等几秒后按「重试」。" }],
    ["La conexión con el servidor falló. Si tu ISP bloquea las fuentes, activa DNS Anti-bloqueo y reintenta.", { ko: "서버 연결에 실패했습니다. 인터넷 제공업체가 소스를 차단한다면 차단 우회 DNS를 켜고 다시 시도하세요.", tr: "Sunucu bağlantısı başarısız oldu. İnternet sağlayıcın kaynakları engelliyorsa Engelleme Karşıtı DNS'i açıp yeniden dene.", hi: "सर्वर से कनेक्शन विफल रहा। अगर आपका ISP सोर्स ब्लॉक करता है, तो एंटी-ब्लॉक DNS चालू करके फिर से कोशिश करें।", vi: "Kết nối tới máy chủ thất bại. Nếu nhà mạng chặn nguồn, hãy bật DNS chống chặn rồi thử lại.", zh: "服务器连接失败。如果你的运营商屏蔽了来源，请开启防屏蔽 DNS 后重试。" }],
    ["Reuniendo tus historias…", { ko: "이야기를 모으는 중…", tr: "Hikâyelerin toplanıyor…", hi: "आपकी कहानियाँ जुटाई जा रही हैं…", vi: "Đang gom các câu chuyện của bạn…", zh: "正在整理你的故事…" }],
    ["Tu biblioteca está lista", { ko: "라이브러리가 준비됐어요", tr: "Kütüphanen hazır", hi: "आपकी लाइब्रेरी तैयार है", vi: "Thư viện của bạn đã sẵn sàng", zh: "你的片库已就绪" }],
    ["Ver mi biblioteca", { ko: "내 라이브러리 보기", tr: "Kütüphanemi gör", hi: "मेरी लाइब्रेरी देखें", vi: "Xem thư viện của tôi", zh: "查看我的片库" }],
    ["Explorar · buscar", { ko: "탐색 · 검색", tr: "Keşfet · ara", hi: "एक्सप्लोर · खोजें", vi: "Khám phá · tìm kiếm", zh: "浏览 · 搜索" }],
    ["Seleccionar · controles del vídeo", { ko: "선택 · 영상 컨트롤", tr: "Seç · video kontrolleri", hi: "चुनें · वीडियो कंट्रोल", vi: "Chọn · điều khiển video", zh: "选择 · 视频控制" }],
    ["Con controles abiertos: buscar en el vídeo", { ko: "컨트롤이 열려 있을 때: 영상 탐색", tr: "Kontroller açıkken: videoda ileri/geri sar", hi: "कंट्रोल खुले होने पर: वीडियो में आगे-पीछे करें", vi: "Khi mở điều khiển: tua video", zh: "控制栏打开时：拖动视频进度" }],
    ["Cerrar · volver", { ko: "닫기 · 뒤로", tr: "Kapat · geri", hi: "बंद करें · वापस", vi: "Đóng · quay lại", zh: "关闭 · 返回" }],
    ["La batalla definitiva de la Guerra de Sangre de los Mil Años entre los Segadores de Almas y los Quincy.", { ko: "삼계가 충돌하는 가운데 사신과 퀸시가 벌이는 천년혈전의 최종 결전.", tr: "Üç Dünya çarpışırken Ruh Biçiciler ile Quincy'ler arasındaki Bin Yıllık Kan Savaşı'nın son çarpışması.", hi: "तीनों लोकों के टकराव के बीच सोल रीपर्स और क्विंसी के बीच हज़ार साल के रक्त युद्ध की अंतिम लड़ाई।", vi: "Trận chiến cuối cùng của Huyết Chiến Ngàn Năm giữa Tử thần và Quincy khi Ba Thế Giới va chạm.", zh: "三界碰撞之际，死神与灭却师之间千年血战的最终决战。" }],
    ["En su segundo año combatiendo el crimen, Batman descubre la corrupción en Gotham mientras persigue a un asesino en serie conocido como Enigma.", { ko: "범죄와 싸운 지 2년째, 배트맨은 리들러라는 가학적인 연쇄살인마를 쫓던 중 자신의 가문과 얽힌 고담의 부패를 파헤친다.", tr: "Suçla mücadelesinin ikinci yılında Batman, Riddler adlı sadist bir seri katilin peşindeyken Gotham'da kendi ailesine uzanan yolsuzluğu ortaya çıkarır.", hi: "अपराध से लड़ने के दूसरे साल में, रिडलर नाम के एक क्रूर सीरियल किलर का पीछा करते हुए बैटमैन गॉथम में अपने ही परिवार से जुड़े भ्रष्टाचार का पर्दाफ़ाश करता है।", vi: "Trong năm thứ hai chống tội phạm, Batman phát hiện sự mục nát ở Gotham liên quan đến chính gia đình mình khi truy lùng kẻ sát nhân hàng loạt Riddler.", zh: "打击犯罪的第二年，蝙蝠侠在追捕名为谜语人的连环杀手时，揭开了与自己家族相关的哥谭腐败。" }],
    ["Capítulos 1 a 4 · 4 películas", { ko: "챕터 1~4 · 영화 4편", tr: "1–4. bölümler · 4 film", hi: "चैप्टर 1 से 4 · 4 फ़िल्में", vi: "Chương 1 đến 4 · 4 phim", zh: "第 1 至 4 章 · 4 部电影" }],
    ["Clásicos esenciales · 10 películas", { ko: "필수 고전 · 영화 10편", tr: "Temel klasikler · 10 film", hi: "ज़रूरी क्लासिक्स · 10 फ़िल्में", vi: "Kinh điển thiết yếu · 10 phim", zh: "必看经典 · 10 部电影" }],
    ["Colección esencial · 7 películas", { ko: "필수 컬렉션 · 영화 7편", tr: "Temel koleksiyon · 7 film", hi: "ज़रूरी कलेक्शन · 7 फ़िल्में", vi: "Bộ sưu tập thiết yếu · 7 phim", zh: "必看合集 · 7 部电影" }],
    ["DB · Z · Super · Broly · 4 entregas", { ko: "DB · Z · Super · Broly · 4편", tr: "DB · Z · Super · Broly · 4 kısım", hi: "DB · Z · Super · Broly · 4 भाग", vi: "DB · Z · Super · Broly · 4 phần", zh: "DB · Z · Super · Broly · 4 部" }],
    ["Dark Knight · Arkham · Gotham · 10 películas", { ko: "Dark Knight · Arkham · Gotham · 영화 10편", tr: "Dark Knight · Arkham · Gotham · 10 film", hi: "Dark Knight · Arkham · Gotham · 10 फ़िल्में", vi: "Dark Knight · Arkham · Gotham · 10 phim", zh: "Dark Knight · Arkham · Gotham · 10 部电影" }],
    ["Ethan Hunt · 7 películas", { ko: "Ethan Hunt · 영화 7편", tr: "Ethan Hunt · 7 film", hi: "Ethan Hunt · 7 फ़िल्में", vi: "Ethan Hunt · 7 phim", zh: "Ethan Hunt · 7 部电影" }],
    ["Familia y velocidad · 10 películas", { ko: "가족과 스피드 · 영화 10편", tr: "Aile ve hız · 10 film", hi: "परिवार और रफ़्तार · 10 फ़िल्में", vi: "Gia đình và tốc độ · 10 phim", zh: "家人与速度 · 10 部电影" }],
    ["Hogwarts completo · 8 películas", { ko: "호그와트 전체 · 영화 8편", tr: "Tüm Hogwarts · 8 film", hi: "पूरा हॉगवर्ट्स · 8 फ़िल्में", vi: "Trọn bộ Hogwarts · 8 phim", zh: "霍格沃茨全集 · 8 部电影" }],
    ["Isla Nublar · 6 películas", { ko: "이슬라 누블라 · 영화 6편", tr: "Isla Nublar · 6 film", hi: "इस्ला नुब्लार · 6 फ़िल्में", vi: "Isla Nublar · 6 phim", zh: "努布拉岛 · 6 部电影" }],
    ["Jack Sparrow · 5 películas", { ko: "잭 스패로우 · 영화 5편", tr: "Jack Sparrow · 5 film", hi: "जैक स्पैरो · 5 फ़िल्में", vi: "Jack Sparrow · 5 phim", zh: "杰克·斯派洛 · 5 部电影" }],
    ["Kimetsu no Yaiba · 5 arcos", { ko: "귀멸의 칼날 · 5개 아크", tr: "Kimetsu no Yaiba · 5 arc", hi: "किमेत्सु नो यैबा · 5 आर्क", vi: "Kimetsu no Yaiba · 5 arc", zh: "鬼灭之刃 · 5 个篇章" }],
    ["Liga de la Justicia · Superman · 8 películas", { ko: "저스티스 리그 · 슈퍼맨 · 영화 8편", tr: "Adalet Birliği · Superman · 8 film", hi: "जस्टिस लीग · सुपरमैन · 8 फ़िल्में", vi: "Liên minh Công lý · Superman · 8 phim", zh: "正义联盟 · 超人 · 8 部电影" }],
    ["Línea temporal completa · 7 arcos", { ko: "전체 타임라인 · 7개 아크", tr: "Tam zaman çizelgesi · 7 arc", hi: "पूरी टाइमलाइन · 7 आर्क", vi: "Toàn bộ dòng thời gian · 7 arc", zh: "完整时间线 · 7 个篇章" }],
    ["Naruto + Shippuden · 2 series", { ko: "나루토 + 질풍전 · 2개 시리즈", tr: "Naruto + Shippuden · 2 dizi", hi: "नारुतो + शिपूडेन · 2 सीरीज़", vi: "Naruto + Shippuden · 2 bộ", zh: "火影忍者 + 疾风传 · 2 部剧集" }],
    ["Orden cronológico galáctico · 8 títulos", { ko: "은하 연대기 순 · 8편", tr: "Galaktik kronolojik sıra · 8 yapım", hi: "गैलेक्टिक कालक्रम · 8 टाइटल", vi: "Thứ tự thời gian thiên hà · 8 tựa", zh: "银河时间顺序 · 8 部" }],
    ["Orden cronológico · 13 películas", { ko: "시간순 · 영화 13편", tr: "Kronolojik sıra · 13 film", hi: "कालक्रम · 13 फ़िल्में", vi: "Thứ tự thời gian · 13 phim", zh: "时间顺序 · 13 部电影" }],
    ["Orden cronológico · 3 entregas", { ko: "시간순 · 3편", tr: "Kronolojik sıra · 3 kısım", hi: "कालक्रम · 3 भाग", vi: "Thứ tự thời gian · 3 phần", zh: "时间顺序 · 3 部" }],
    ["Raimi · Amazing · MCU · Spider-Verse · 10 películas", { ko: "Raimi · Amazing · MCU · Spider-Verse · 영화 10편", tr: "Raimi · Amazing · MCU · Spider-Verse · 10 film", hi: "Raimi · Amazing · MCU · Spider-Verse · 10 फ़िल्में", vi: "Raimi · Amazing · MCU · Spider-Verse · 10 phim", zh: "Raimi · Amazing · MCU · Spider-Verse · 10 部电影" }],
    ["Serie original + Guerra Sangrienta · 5 entregas", { ko: "오리지널 시리즈 + 천년혈전 · 5편", tr: "Orijinal dizi + Kan Savaşı · 5 kısım", hi: "ओरिजिनल सीरीज़ + ब्लड वॉर · 5 भाग", vi: "Bản gốc + Huyết Chiến · 5 phần", zh: "原作系列 + 千年血战 · 5 部" }],
    ["Temporadas 1 a 7 · 7 entregas", { ko: "시즌 1~7 · 7편", tr: "1–7. sezonlar · 7 kısım", hi: "सीज़न 1 से 7 · 7 भाग", vi: "Mùa 1 đến 7 · 7 phần", zh: "第 1 至 7 季 · 7 部" }],
    ["Tierra Media cronológica · 6 películas", { ko: "시간순 중간계 · 영화 6편", tr: "Kronolojik Orta Dünya · 6 film", hi: "मिडिल-अर्थ कालक्रम · 6 फ़िल्में", vi: "Trung Địa theo thời gian · 6 phim", zh: "中土时间线 · 6 部电影" }],
    ["Trilogía Tony Stark · 3 películas", { ko: "토니 스타크 3부작 · 영화 3편", tr: "Tony Stark üçlemesi · 3 film", hi: "टोनी स्टार्क ट्रिलॉजी · 3 फ़िल्में", vi: "Bộ ba Tony Stark · 3 phim", zh: "托尼·斯塔克三部曲 · 3 部电影" }],
    ["Subtítulos automáticos", { ko: "자동 자막", tr: "Otomatik altyazı", hi: "ऑटोमैटिक सबटाइटल", vi: "Phụ đề tự động", zh: "自动字幕" }],
    ["Idioma de los capítulos", { ko: "챕터 언어", tr: "Bölüm dili", hi: "चैप्टर की भाषा", vi: "Ngôn ngữ chương", zh: "章节语言" }],
    ["Ver descargas", { ko: "다운로드 보기", tr: "İndirilenleri gör", hi: "डाउनलोड देखें", vi: "Xem nội dung đã tải", zh: "查看下载" }],
    ["Pantalla completa", { ko: "전체 화면", tr: "Tam ekran", hi: "फ़ुलस्क्रीन", vi: "Toàn màn hình", zh: "全屏" }],
    ["Sin conexión. Se muestra lo guardado.", { ko: "오프라인입니다. 저장된 콘텐츠를 보여줘요.", tr: "Çevrimdışı. Kaydedilenler gösteriliyor.", hi: "ऑफ़लाइन। सेव किया गया कंटेंट दिख रहा है।", vi: "Ngoại tuyến. Đang hiển thị nội dung đã lưu.", zh: "离线中，正在显示已保存的内容。" }],
    ["Esta página tarda demasiado", { ko: "페이지 로딩이 너무 오래 걸려요", tr: "Bu sayfa çok uzun sürüyor", hi: "यह पेज बहुत देर ले रहा है", vi: "Trang này tải quá lâu", zh: "此页面加载时间过长" }],
    ["No hay conexión a internet.", { ko: "인터넷에 연결되어 있지 않아요.", tr: "İnternet bağlantısı yok.", hi: "इंटरनेट कनेक्शन नहीं है।", vi: "Không có kết nối internet.", zh: "没有网络连接。" }],
    ["El servicio no responde ahora mismo.", { ko: "지금 서비스가 응답하지 않아요.", tr: "Hizmet şu anda yanıt vermiyor.", hi: "सेवा अभी जवाब नहीं दे रही है।", vi: "Dịch vụ hiện không phản hồi.", zh: "服务暂时没有响应。" }],
  ]);
  const EXT_LOC_VIZH = new Map([
    ["Inicio", { vi: "Trang chủ", zh: "首页" }], ["Explorar", { vi: "Khám phá", zh: "浏览" }],
    ["Novedades", { vi: "Mới", zh: "最新" }], ["Biblioteca", { vi: "Thư viện", zh: "片库" }],
    ["Comunidad", { vi: "Cộng đồng", zh: "社区" }], ["Buscar", { vi: "Tìm kiếm", zh: "搜索" }],
    ["Todo", { vi: "Tất cả", zh: "全部" }], ["Todos", { vi: "Tất cả", zh: "全部" }],
    ["Anime", { vi: "Anime", zh: "动漫" }], ["Películas", { vi: "Phim lẻ", zh: "电影" }],
    ["Película", { vi: "Phim lẻ", zh: "电影" }], ["Series y TV", { vi: "Phim bộ & TV", zh: "剧集与电视" }],
    ["Series TV", { vi: "Phim bộ", zh: "剧集" }], ["Series", { vi: "Phim bộ", zh: "剧集" }],
    ["Series turcas", { vi: "Phim Thổ Nhĩ Kỳ", zh: "土耳其剧" }], ["Turco", { vi: "Thổ Nhĩ Kỳ", zh: "土耳其语" }],
    ["Manga", { vi: "Manga", zh: "漫画" }], ["Manhwa", { vi: "Manhwa", zh: "韩漫" }],
    ["Calidad 4K", { vi: "Chất lượng 4K", zh: "4K 超清" }], ["Reproducir", { vi: "Phát", zh: "播放" }],
    ["Pausar", { vi: "Tạm dừng", zh: "暂停" }], ["Detalles", { vi: "Chi tiết", zh: "详情" }],
    ["Seguir viendo", { vi: "Tiếp tục xem", zh: "继续观看" }], ["Últimos episodios", { vi: "Tập mới nhất", zh: "最新剧集" }],
    ["Anime más visto", { vi: "Anime xem nhiều nhất", zh: "最受欢迎动漫" }], ["Películas más vistas", { vi: "Phim phổ biến", zh: "热门电影" }],
    ["Estrenos de hoy", { vi: "Lịch phát sóng hôm nay", zh: "今日更新" }], ["¿Qué veo?", { vi: "Xem gì hôm nay?", zh: "看什么好？" }],
    ["Calendario", { vi: "Lịch chiếu", zh: "放送表" }], ["Géneros", { vi: "Thể loại", zh: "分类" }],
    ["Aleatorio", { vi: "Ngẫu nhiên", zh: "随机推荐" }], ["Mi lista", { vi: "Danh sách của tôi", zh: "我的列表" }],
    ["Lista", { vi: "Danh sách", zh: "列表" }], ["Favoritas", { vi: "Yêu thích", zh: "收藏" }],
    ["Favoritos", { vi: "Yêu thích", zh: "收藏" }], ["Historial", { vi: "Lịch sử", zh: "历史" }],
    ["Descargas", { vi: "Tải xuống", zh: "下载" }], ["Descargar", { vi: "Tải về", zh: "下载" }],
    ["Fuentes", { vi: "Nguồn phát", zh: "片源" }], ["Fuentes y add-ons", { vi: "Nguồn & Tiện ích", zh: "片源与插件" }],
    ["Estadísticas", { vi: "Thống kê", zh: "统计" }], ["Ver juntos", { vi: "Xem cùng nhau", zh: "一起看" }],
    ["Perfil", { vi: "Hồ sơ", zh: "个人资料" }], ["Ajustes", { vi: "Cài đặt", zh: "设置" }],
    ["General", { vi: "Chung", zh: "通用" }], ["Reproducción", { vi: "Phát lại", zh: "播放设置" }],
    ["Subtítulos", { vi: "Phụ đề", zh: "字幕" }], ["Idiomas", { vi: "Ngôn ngữ", zh: "语言" }],
    ["Idioma", { vi: "Ngôn ngữ", zh: "语言" }], ["Idioma de la app", { vi: "Ngôn ngữ ứng dụng", zh: "应用语言" }],
    ["Apariencia", { vi: "Giao diện", zh: "外观" }], ["Notificaciones", { vi: "Thông báo", zh: "通知" }],
    ["Almacenamiento", { vi: "Lưu trữ", zh: "存储空间" }], ["Tus datos", { vi: "Dữ liệu của bạn", zh: "你的数据" }],
    ["Contenido", { vi: "Nội dung", zh: "内容" }], ["Ayuda", { vi: "Trợ giúp", zh: "帮助" }],
    ["Reiniciar ahora", { vi: "Khởi động lại ngay", zh: "立即重启" }], ["Cancelar", { vi: "Hủy", zh: "取消" }],
    ["Guardar", { vi: "Lưu", zh: "保存" }], ["Borrar", { vi: "Xóa", zh: "清除" }],
    ["Reintentar", { vi: "Thử lại", zh: "重试" }], ["Cargar más", { vi: "Tải thêm", zh: "加载更多" }],
    ["Sin resultados", { vi: "Không có kết quả", zh: "无结果" }], ["Buscando…", { vi: "Đang tìm…", zh: "搜索中…" }],
    ["Episodio", { vi: "Tập", zh: "集" }], ["Episodios", { vi: "Số tập", zh: "剧集" }], ["episodios", { vi: "tập", zh: "集" }],
    ["Tendencias", { vi: "Thịnh hành", zh: "热门趋势" }], ["Populares", { vi: "Phổ biến", zh: "人气" }],
    ["Mejor valorados", { vi: "Đánh giá cao", zh: "最高评分" }], ["Nuevos", { vi: "Mới nhất", zh: "最新" }],
    ["Ordenar", { vi: "Sắp xếp", zh: "排序" }], ["Filtros", { vi: "Bộ lọc", zh: "筛选" }],
    ["Viendo", { vi: "Đang xem", zh: "在看" }], ["Pendientes", { vi: "Dự định xem", zh: "想看" }],
    ["Completados", { vi: "Đã xem xong", zh: "看过" }], ["En pausa", { vi: "Tạm dừng", zh: "搁置" }],
    ["Abandonados", { vi: "Đã bỏ", zh: "抛弃" }], ["Calidad", { vi: "Chất lượng", zh: "画质" }],
    ["Velocidad", { vi: "Tốc độ", zh: "倍速" }], ["Normal", { vi: "Bình thường", zh: "正常" }],
    ["Pista de audio", { vi: "Âm thanh", zh: "音轨" }], ["Doblaje", { vi: "Lồng tiếng", zh: "配音" }],
    ["Subtitulado", { vi: "Phụ đề", zh: "字幕版" }], ["Idioma del doblaje", { vi: "Ngôn ngữ lồng tiếng", zh: "配音语言" }],
    ["Privada · Solo app", { vi: "Riêng tư · Chỉ trong app", zh: "私有 · 仅限本应用" }],
    ["Importar add-on de RE:OTAKU Add-on / Extensión", { vi: "Nhập add-on RE:OTAKU Add-on / Tiện ích", zh: "导入 RE:OTAKU Add-on 插件 / 扩展" }],
    ["Importar", { vi: "Nhập", zh: "导入" }], ["Reconectar AniList", { vi: "Kết nối lại AniList", zh: "重新连接 AniList" }],
    ["Hardsub (subtítulos integrados)", { vi: "Hardsub (phụ đề gắn cứng)", zh: "硬字幕（内嵌画面字幕）" }],
    ["Hardsub activado", { vi: "Hardsub đang bật", zh: "硬字幕已开启" }],
    ["Hardsub desactivado", { vi: "Hardsub đã tắt", zh: "硬字幕已关闭" }],
    ["Graba los subtítulos directamente sobre el vídeo en anime, películas y series.", { vi: "Gắn trực tiếp phụ đề lên khung hình cho anime, phim lẻ và phim bộ.", zh: "在动漫、电影和剧集画面上直接渲染内嵌字幕。" }],
    ["Traducir subtítulos", { vi: "Dịch phụ đề tự động", zh: "自动翻译字幕" }],
    ["Todos los idiomas", { vi: "Tất cả ngôn ngữ", zh: "所有语言" }],
    ["Sin subtítulos", { vi: "Tắt phụ đề", zh: "关闭字幕" }],
    ["Activar subtítulos", { vi: "Bật phụ đề", zh: "开启字幕" }],
    ["Activados", { vi: "Đang bật", zh: "已开启" }],
    ["Activado", { vi: "Bật", zh: "已开启" }],
    ["Desactivado", { vi: "Tắt", zh: "已关闭" }],
    ["Automática", { vi: "Tự động", zh: "自动" }],
    ["Original", { vi: "Bản gốc", zh: "原声" }],
    ["Sincronización", { vi: "Đồng bộ phụ đề", zh: "字幕同步" }],
    ["Restablecer", { vi: "Đặt lại", zh: "重置" }],
    ["Apariencia", { vi: "Giao diện", zh: "外观" }],
    ["Tamaño", { vi: "Cỡ chữ", zh: "大小" }],
    ["Pequeño", { vi: "Nhỏ", zh: "小" }],
    ["Grande", { vi: "Lớn", zh: "大" }],
    ["Enorme", { vi: "Rất lớn", zh: "特大" }],
    ["Color", { vi: "Màu sắc", zh: "颜色" }],
    ["Blanco", { vi: "Trắng", zh: "白色" }],
    ["Amarillo", { vi: "Vàng", zh: "黄色" }],
    ["Cian", { vi: "Xanh lơ", zh: "青色" }],
    ["Verde", { vi: "Xanh lá", zh: "绿色" }],
    ["Borde", { vi: "Viền chữ", zh: "描边" }],
    ["Contorno", { vi: "Viền", zh: "轮廓" }],
    ["Sombra", { vi: "Đổ bóng", zh: "阴影" }],
    ["Caja", { vi: "Nền hộp", zh: "背景框" }],
    ["Fondo", { vi: "Nền", zh: "背景" }],
    ["Posición", { vi: "Vị trí", zh: "位置" }],
    ["Abajo", { vi: "Dưới", zh: "底部" }],
    ["Más alta", { vi: "Cao hơn", zh: "较高" }],
    ["Arriba", { vi: "Trên", zh: "顶部" }],
    ["Letra en negrita", { vi: "Chữ đậm", zh: "粗体字" }],
    ["Enviar a TV", { vi: "Phát lên TV", zh: "投屏到电视" }],
    ["Enviar a TV (Cast)", { vi: "Phát lên TV (Cast)", zh: "投屏到电视 (Cast)" }],
    ["Vibración y respuesta háptica", { vi: "Rung & Phản hồi xúc giác", zh: "触觉反馈与震动" }],
    ["Respuesta háptica y vibraciones", { vi: "Phản hồi xúc giác và rung", zh: "触觉反馈与震动" }],
    ["Intensidad de vibración", { vi: "Cường độ rung", zh: "震动强度" }],
    ["Suave", { vi: "Nhẹ", zh: "轻" }],
    ["Fuerte", { vi: "Mạnh", zh: "强" }],
    ["Gestos en el reproductor", { vi: "Cử chỉ trình phát", zh: "播放器手势" }],
    ["Gestos del reproductor", { vi: "Cử chỉ trình phát", zh: "播放器手势" }],
    ["Imagen en imagen automática (PiP)", { vi: "Tự động hình trong hình (PiP)", zh: "自动画中画 (PiP)" }],
    ["Imagen en imagen automático (PiP)", { vi: "Tự động hình trong hình (PiP)", zh: "自动画中画 (PiP)" }],
    ["Saltar intro y outro automáticamente", { vi: "Tự động bỏ qua mở đầu & kết thúc", zh: "自动跳过片头和片尾" }],
    ["Saltar intros y outros automáticamente", { vi: "Tự động bỏ qua mở đầu & kết thúc", zh: "自动跳过片头和片尾" }],
    ["Temporizador", { vi: "Hẹn giờ tắt", zh: "睡眠定时" }],
    ["Formato de imagen", { vi: "Tỷ lệ khung hình", zh: "画面比例" }],
    ["Ajustar", { vi: "Vừa màn hình", zh: "适应" }],
    ["Rellenar", { vi: "Lấp đầy", zh: "填充" }],
    ["Estirar", { vi: "Kéo giãn", zh: "拉伸" }],
    ["Reproducción automática", { vi: "Tự động phát tập tiếp theo", zh: "自动连播" }],
    ["Siguiente episodio", { vi: "Tập tiếp theo", zh: "下一集" }],
    ["Este episodio no tiene subtítulos en tu idioma", { vi: "Tập này chưa có phụ đề cho ngôn ngữ của bạn", zh: "本集暂无您语言的字幕" }],
    ["No se pudieron cargar los subtítulos", { vi: "Không thể tải phụ đề", zh: "无法加载字幕" }],
    ["Buscando en ReotakuSubtitles…", { vi: "Đang tìm trên ReotakuSubtitles…", zh: "正在搜索 ReotakuSubtitles…" }],
    ["Acción", { vi: "Hành động", zh: "动作" }],
    ["Aventura", { vi: "Phiêu lưu", zh: "冒险" }],
    ["Comedia", { vi: "Hài hước", zh: "喜剧" }],
    ["Drama", { vi: "Chính kịch", zh: "剧情" }],
    ["Fantasía", { vi: "Giả tưởng", zh: "奇幻" }],
    ["Romance", { vi: "Lãng mạn", zh: "爱情" }],
    ["Terror", { vi: "Kinh dị", zh: "恐怖" }],
    ["Misterio", { vi: "Bí ẩn", zh: "悬疑" }],
    ["Suspense", { vi: "Giật gân", zh: "惊悚" }],
    ["Ciencia ficción", { vi: "Khoa học viễn tưởng", zh: "科幻" }],
    ["Deportes", { vi: "Thể thao", zh: "运动" }],
    ["Crimen", { vi: "Tội phạm", zh: "犯罪" }],
    ["Familia", { vi: "Gia đình", zh: "家庭" }],
    ["Historia", { vi: "Lịch sử", zh: "历史" }],
    ["Guerra", { vi: "Chiến tranh", zh: "战争" }],
    ["Psicológico", { vi: "Tâm lý", zh: "心理" }],
    ["Sobrenatural", { vi: "Siêu nhiên", zh: "超自然" }],
    ["Recuentos de la vida", { vi: "Đời thường", zh: "日常" }],
    ["Animación", { vi: "Hoạt hình", zh: "动画" }],
    ["Documental", { vi: "Tài liệu", zh: "纪录片" }],
    ["Destacado", { vi: "Nổi bật", zh: "精选" }],
    ["Elegido para ti", { vi: "Đề xuất cho bạn", zh: "为你精选" }],
    ["Descubrir", { vi: "Khám phá", zh: "发现" }],
    ["Tuyo", { vi: "Của bạn", zh: "我的" }],
    ["Con amigos", { vi: "Cùng bạn bè", zh: "与好友" }],
    ["Cuenta", { vi: "Tài khoản", zh: "账户" }],
    ["Centro", { vi: "Trung tâm", zh: "中心" }],
    ["Invitado", { vi: "Khách", zh: "访客" }],
    ["Catálogo", { vi: "Danh mục", zh: "片库" }],
    ["Disponible", { vi: "Khả dụng", zh: "可观看" }],
    ["Estrenada", { vi: "Đã phát hành", zh: "已上映" }],
    ["Finalizada", { vi: "Đã hoàn thành", zh: "已完结" }],
    ["En emisión", { vi: "Đang phát sóng", zh: "连载中" }],
    ["Verificación de edad requerida", { vi: "Yêu cầu xác minh độ tuổi", zh: "需要年龄验证" }],
    ["Soy mayor de 18 años · Entrar", { vi: "Tôi đủ 18 tuổi · Vào", zh: "我已满18岁 · 进入" }],
    ["Volver al inicio", { vi: "Về trang chủ", zh: "返回首页" }],
    ["Buscar en Hentai", { vi: "Tìm kiếm Hentai", zh: "搜索里番" }],
    ["Salir", { vi: "Thoát", zh: "退出" }],
    ["Elige tu idioma", { vi: "Chọn ngôn ngữ của bạn", zh: "选择您的语言" }],
    ["Continuar", { vi: "Tiếp tục", zh: "继续" }],
    ["Empezar", { vi: "Bắt đầu", zh: "开始" }],
    ["Ya tengo cuenta", { vi: "Tôi đã có tài khoản", zh: "已有账号" }],
    ["Atrás", { vi: "Quay lại", zh: "返回" }],
    ["Ahora no", { vi: "Để sau", zh: "暂不" }],
    ["Terminar", { vi: "Hoàn tất", zh: "完成" }],
    ["La app y sus subtítulos usan este idioma.", { vi: "Ứng dụng và phụ đề tự động dùng ngôn ngữ này.", zh: "应用和字幕将使用此语言。" }],
    ["Buscar anime, películas, series y manga", { vi: "Tìm anime, phim lẻ, phim bộ và manga", zh: "搜索动漫、电影、剧集和漫画" }],
    ["Buscar manga, manhwa…", { vi: "Tìm manga, manhwa…", zh: "搜索漫画、韩漫…" }],
    ["Buscar series o películas turcas…", { vi: "Tìm phim bộ hoặc phim lẻ Thổ Nhĩ Kỳ…", zh: "搜索土耳其剧或电影…" }],
    ["Cargando vídeo…", { vi: "Đang tải video…", zh: "正在加载视频…" }],
    ["Red y DNS (Anti-bloqueo)", { vi: "Mạng & DNS (Chống chặn)", zh: "网络与 DNS（防屏蔽）" }],
    ["Privacidad y spoilers", { vi: "Quyền riêng tư & Spoiler", zh: "隐私与防剧透" }],
    ["Importar, exportar y borrar", { vi: "Nhập, xuất và xóa dữ liệu", zh: "导入、导出与清除" }],
    ["Shaders e imagen", { vi: "Bộ lọc & Hình ảnh", zh: "着色器与画质" }],
    ["Extensiones y fuentes", { vi: "Tiện ích & Nguồn phát", zh: "扩展与片源" }],
    ["Sincronización (AniList · MAL · SIMKL)", { vi: "Đồng bộ (AniList · MAL · SIMKL)", zh: "同步中心 (AniList · MAL · SIMKL)" }],
    ["descargas", { vi: "lượt tải", zh: "次下载" }],
    ["vistos", { vi: "đã xem", zh: "已看" }],
    ["títulos", { vi: "tác phẩm", zh: "部作品" }],
    ["días seguidos", { vi: "ngày liên tiếp", zh: "天连续" }],
    ["Películas vistas", { vi: "Phim đã xem", zh: "已看电影" }],
    ["Formato", { vi: "Định dạng", zh: "格式" }],
    ["Tipo", { vi: "Loại", zh: "类型" }],
    ["Nota", { vi: "Điểm", zh: "评分" }],
    ["Tendencia", { vi: "Thịnh hành", zh: "趋势" }],
    ["Popular", { vi: "Phổ biến", zh: "热门" }],
    ["Nuevo", { vi: "Mới", zh: "最新" }],
    ["Compartir", { vi: "Chia sẻ", zh: "分享" }],
    ["Tráiler", { vi: "Trailer", zh: "预告片" }],
    ["Manhua", { vi: "Manhua", zh: "国漫" }],
    ["Novelas ligeras", { vi: "Light Novel", zh: "轻小说" }],
    ["Verano", { vi: "Mùa hè", zh: "夏季" }],
    ["Otoño", { vi: "Mùa thu", zh: "秋季" }],
    ["Invierno", { vi: "Mùa đông", zh: "冬季" }],
    ["Primavera", { vi: "Mùa xuân", zh: "春季" }],
    ["Nivel", { vi: "Cấp", zh: "等级" }],
    ["Se unió en", { vi: "Tham gia vào", zh: "加入于" }],
    ["Continuar episodio", { vi: "Tiếp tục tập", zh: "继续第" }],
    ["Esta semana", { vi: "Tuần này", zh: "本周" }],
    ["Ver en grupo", { vi: "Xem chung", zh: "一起看" }],
    ["Novedades de temporada", { vi: "Mới mùa này", zh: "本季新番" }],
    ["Estrenos de temporada", { vi: "Mới mùa này", zh: "本季新番" }],
    ["Joyas ocultas", { vi: "Tuyệt phẩm ẩn giấu", zh: "冷门佳作" }],
    ["Para maratonear el fin de semana", { vi: "Cày phim cuối tuần", zh: "周末连看" }],
    ["Clásicos de siempre", { vi: "Kinh điển mọi thời đại", zh: "永恒经典" }],
    ["Clásicos", { vi: "Kinh điển", zh: "经典" }],
    ["La app", { vi: "Ứng dụng", zh: "应用" }],
    ["Negro", { vi: "Đen", zh: "纯黑" }],
    ["Oscuro", { vi: "Tối", zh: "深色" }],
    ["Claro", { vi: "Sáng", zh: "浅色" }],
    ["Perfil, foto y logros", { vi: "Hồ sơ, ảnh đại diện và thành tích", zh: "资料、头像与成就" }],
    ["Inicia sesión o crea cuenta", { vi: "Đăng nhập hoặc tạo tài khoản", zh: "登录或注册账号" }],
    ["Iniciar sesión", { vi: "Đăng nhập", zh: "登录" }],
    ["Saltar intro", { vi: "Bỏ qua mở đầu", zh: "跳过片头" }],
    ["Saltar créditos", { vi: "Bỏ qua kết thúc", zh: "跳过片尾" }],
    ["Este episodio aún no se ha emitido.", { vi: "Tập này chưa phát sóng.", zh: "本集尚未播出。" }],
    ["Subtítulos en inglés (respaldo)", { vi: "Phụ đề tiếng Anh (dự phòng)", zh: "英文字幕（备用）" }],
    ["Auto-traduciendo subtítulos…", { vi: "Đang tự động dịch phụ đề…", zh: "正在自动翻译字幕…" }],
    ["Ahorro de datos", { vi: "Tiết kiệm dữ liệu", zh: "省流量模式" }],
    ["Mantiene Auto en 720p o menos", { vi: "Giữ Tự động ở mức 720p trở xuống", zh: "自动画质最高 720p" }],
    ["Alta definición", { vi: "Độ phân giải cao", zh: "高清" }],
    ["Estándar", { vi: "Tiêu chuẩn", zh: "标清" }],
    ["Se ajusta a tu conexión", { vi: "Tự động theo tốc độ mạng", zh: "根据网络自动调整" }],
    ["Japonés (Original)", { vi: "Tiếng Nhật (Gốc)", zh: "日语（原声）" }],
    ["Inglés (Dub)", { vi: "Tiếng Anh (Lồng tiếng)", zh: "英语（配音）" }],
    ["Preparando transmisión…", { vi: "Đang chuẩn bị phát…", zh: "正在准备播放…" }],
    ["Conectando…", { vi: "Đang kết nối…", zh: "正在连接…" }],
    ["Iniciando reproducción…", { vi: "Đang bắt đầu phát…", zh: "正在开始播放…" }],
    ["Português (Brasil) Dub", { vi: "Lồng tiếng Bồ Đào Nha (Brazil)", zh: "巴西葡萄牙语配音" }],
    ["Doblaje al portugués de Brasil (Dublado) integrado como pista de audio extra en el reproductor de anime.", { vi: "Tích hợp lồng tiếng Bồ Đào Nha (Brazil) làm kênh âm thanh bổ sung trong trình phát anime.", zh: "内置巴西葡萄牙语配音作为动漫播放器的附加音轨。" }],
    ["No disponible en Portugués (Brasil) para este episodio", { vi: "Chưa có lồng tiếng Bồ Đào Nha (Brazil) cho tập này", zh: "本集暂不支持巴西葡萄牙语配音" }],
    ["Doblaje en Portugués (Brasil) activado", { vi: "Đã bật lồng tiếng Bồ Đào Nha (Brazil)", zh: "已启用巴西葡萄牙语配音" }],
    ["Doblaje en Portugués (Brasil) desactivado", { vi: "Đã tắt lồng tiếng Bồ Đào Nha (Brazil)", zh: "已关闭巴西葡萄牙语配音" }],
  ]);
  const supported = (code) => locales.some(([key]) => code === key);
  const language = () => {
    const code = typeof settings !== "undefined" && (settings.uiLang || settings.uiLang106);
    return supported(code) ? code : "es";
  };
  const translate = (text, code = language()) => {
    const index = locales.findIndex(([key]) => code === key);
    const trimmed = text.trim();
    const isExtCode = code === "ko" || code === "tr" || code === "hi" || code === "vi" || code === "zh";
    const extHit = (code === "vi" || code === "zh")
      ? (EXT_LOC_VIZH.get(trimmed)?.[code] || EXT_LOC.get(trimmed)?.[code])
      : (isExtCode ? EXT_LOC.get(trimmed)?.[code] : null);
    if (extHit) return text.replace(trimmed, () => extHit);
    const direct = translations.get(trimmed)?.[index] || (isExtCode ? translations.get(trimmed)?.[1] : null);
    const current = location.hash.slice(2).split(/[/?]/)[0];
    if (direct) return text.replace(trimmed, () => direct);
    const label = catalogLabel(trimmed, code === "es" ? "es" : "en");
    if (label && (code === "es" || code === "en" || ["browse", "genres", "genero", "movies", "series", "home", ""].includes(current) || !direct)) {
      if (label !== trimmed || code === "es") return text.replace(trimmed, () => label);
    }
    if (index > 0 && trimmed.length < 90) {
      // "Verano 2026", "Nivel 3", "Se unió en julio", "10 / 100 · Bronce", "Serie · Acción, Aventura": translate the pieces
      const lead = /^(Verano|Otoño|Invierno|Primavera|Nivel|Se unió en|Continuar episodio) (.+)$/.exec(trimmed);
      if (lead) {
        const head = translate(lead[1], code);
        if (head && head !== lead[1]) return text.replace(trimmed, () => head + " " + lead[2]);
      }
      if (/[,·]/.test(trimmed)) {
        let hit = false;
        const out = trimmed.split(/( · |, )/).map((x) => { const r = translations.get(x); if (r && r[index]) { hit = true; return r[index]; } const e = /^(\d+) episodios$/.exec(x); if (e) { const epW = translate("episodios", code); if (epW) { hit = true; return e[1] + " " + epW; } } if (x && x !== trimmed && !/^( · |, )$/.test(x)) { const y = translate(x, code); if (y !== x) { hit = true; return y; } } return x; }).join("");
        if (hit) return text.replace(trimmed, () => out);
      }
    }
    if (index >= 0 && code !== "es") {
      const N = {
        en: ["{n} ago", "in {n}", "{n} min left", "{a} of {b}", "{n} left", "d", "Continue episode {n}", "Picked for {n}", "{n} days"],
        ja: ["{n}前", "{n}後", "残り{n}分", "{a}/{b}", "残り{n}", "日", "エピソード{n}の続き", "{n}へのおすすめ", "{n}日"],
        pt: ["há {n}", "em {n}", "faltam {n} min", "{a} de {b}", "faltam {n}", "d", "Continuar episódio {n}", "Escolhido para {n}", "{n} dias"],
        fr: ["il y a {n}", "dans {n}", "{n} min restantes", "{a} sur {b}", "{n} restants", "j", "Reprendre l’épisode {n}", "Choisi pour {n}", "{n} jours"],
        it: ["{n} fa", "tra {n}", "{n} min rimanenti", "{a} di {b}", "{n} rimanenti", "g", "Continua l’episodio {n}", "Scelto per {n}", "{n} giorni"],
        de: ["vor {n}", "in {n}", "noch {n} Min.", "{a} von {b}", "noch {n}", "T", "Episode {n} fortsetzen", "Für {n} ausgewählt", "{n} Tage"],
        ko: ["{n} 전", "{n} 후", "{n}분 남음", "{a}/{b}", "{n}개 남음", "일", "{n}화 이어 보기", "{n}님을 위한 추천", "{n}일"],
        tr: ["{n} önce", "{n} sonra", "{n} dk kaldı", "{a} / {b}", "{n} kaldı", "g", "{n}. bölüme devam et", "{n} için seçildi", "{n} gün"],
        hi: ["{n} पहले", "{n} में", "{n} मिनट बाकी", "{a} / {b}", "{n} बाकी", "दिन", "एपिसोड {n} जारी रखें", "{n} के लिए चुना गया", "{n} दिन"],
        vi: ["{n} trước", "sau {n}", "còn {n} phút", "{a}/{b}", "còn {n}", "ngày", "Tiếp tục tập {n}", "Đề xuất cho {n}", "{n} ngày"],
        zh: ["{n}前", "{n}后", "剩余 {n} 分钟", "{a}/{b}", "剩余 {n}", "天", "继续观看第 {n} 集", "为 {n} 精选", "{n} 天"]
      }[code];
      if (N) {
        let m, out = null; const unit = (x) => x.replace(/\bd$/, N[5]); const pick = (o) => o[code] || o.en;
        if ((m = /^hace (\d+ (?:s|min|h|d))$/.exec(trimmed))) out = N[0].replace("{n}", unit(m[1]));
        else if ((m = /^en (\d+ (?:min|h|d))$/.exec(trimmed))) out = N[1].replace("{n}", unit(m[1]));
        else if ((m = /^[Qq]uedan (\d+) min$/.exec(trimmed))) out = N[2].replace("{n}", m[1]);
        else if ((m = /^(\d+) de (\d+)$/.exec(trimmed))) out = N[3].replace("{a}", m[1]).replace("{b}", m[2]);
        else if ((m = /^quedan (\d+)$/.exec(trimmed))) out = N[4].replace("{n}", m[1]);
        else if ((m = /^Continuar episodio (\d+)$/.exec(trimmed))) out = N[6].replace("{n}", m[1]);
        else if ((m = /^(?:lunes|martes|miércoles|jueves|viernes|sábado|domingo),? (\d+) de (enero|febrero|marzo|abril|mayo|junio|julio|agosto|septiembre|octubre|noviembre|diciembre)$/i.exec(trimmed))) { const mo = ["enero", "febrero", "marzo", "abril", "mayo", "junio", "julio", "agosto", "septiembre", "octubre", "noviembre", "diciembre"].indexOf(m[2].toLowerCase()), now = new Date(), d = new Date(now.getFullYear() + (mo < now.getMonth() - 6 ? 1 : 0), mo, +m[1]); out = d.toLocaleDateString(code, { weekday: "long", day: "numeric", month: "long" }); }
        else if ((m = /^(\d+) estrenos?$/.exec(trimmed))) out = m[1] + pick({ en: +m[1] === 1 ? " premiere" : " premieres", ja: "本", pt: " estreias", fr: " sorties", it: " uscite", de: " Premieren", ko: "개 신작", tr: " yeni bölüm", hi: " प्रीमियर", vi: " tập mới", zh: " 部新番" });
        else if ((m = /^Vista previa del episodio (\d+)$/.exec(trimmed))) out = pick({ en: "Episode " + m[1] + " preview", ja: "第" + m[1] + "話のプレビュー", pt: "Prévia do episódio " + m[1], fr: "Aperçu de l’épisode " + m[1], it: "Anteprima dell’episodio " + m[1], de: "Vorschau auf Folge " + m[1], ko: m[1] + "화 미리보기", tr: m[1] + ". bölüm önizlemesi", hi: "एपिसोड " + m[1] + " प्रीव्यू", vi: "Xem trước tập " + m[1], zh: "第 " + m[1] + " 集预告" });
        else if ((m = /^Información de (.+)$/.exec(trimmed))) out = pick({ en: "About ", ja: "詳細：", pt: "Sobre ", fr: "À propos de ", it: "Info su ", de: "Über ", ko: "정보: ", tr: "Hakkında: ", hi: "जानकारी: ", vi: "Thông tin: ", zh: "关于 " }) + m[1];
        else if ((m = /^Perfil de (.+)$/.exec(trimmed))) out = pick({ en: "Profile: ", ja: "プロフィール：", pt: "Perfil: ", fr: "Profil : ", it: "Profilo: ", de: "Profil: ", ko: "프로필: ", tr: "Profil: ", hi: "प्रोफ़ाइल: ", vi: "Hồ sơ: ", zh: "个人资料：" }) + translate(m[1], code);
        else if ((m = /^Quitar (.+)$/.exec(trimmed))) out = pick({ en: "Remove ", ja: "削除：", pt: "Remover ", fr: "Retirer ", it: "Rimuovi ", de: "Entfernen: ", ko: "삭제: ", tr: "Kaldır: ", hi: "हटाएं: ", vi: "Xóa ", zh: "移除 " }) + translate(m[1], code);
        else if ((m = /^Calidad de vídeo: (.+)$/.exec(trimmed))) out = pick({ en: "Video quality: ", ja: "画質：", pt: "Qualidade do vídeo: ", fr: "Qualité vidéo : ", it: "Qualità video: ", de: "Videoqualität: ", ko: "화질: ", tr: "Video kalitesi: ", hi: "वीडियो क्वालिटी: ", vi: "Chất lượng video: ", zh: "视频画质：" }) + m[1];
        else if ((m = /^Porque (terminaste|viste) (.+)$/.exec(trimmed))) { const fin = m[1] === "terminaste"; out = code === "ja" ? m[2] + (fin ? "を見終えたあなたへ" : "を見たあなたへ") : (pick({ en: fin ? "Because you finished " : "Because you watched ", pt: fin ? "Porque você terminou " : "Porque você assistiu ", fr: fin ? "Parce que vous avez terminé " : "Parce que vous avez regardé ", it: fin ? "Perché hai finito " : "Perché hai visto ", de: fin ? "Weil du fertig geschaut hast: " : "Weil du geschaut hast: ", ko: fin ? "다 본 작품 기반: " : "시청한 작품 기반: ", tr: fin ? "Bitirdiğin için: " : "İzlediğin için: ", hi: fin ? "क्योंकि आपने पूरा देखा: " : "क्योंकि आपने देखा: ", vi: fin ? "Vì bạn đã xem xong " : "Vì bạn đã xem ", zh: fin ? "因为你看完了 " : "因为你看过 " }) + m[2]); }
        else if ((m = /^Porque (.+) está en tu lista$/.exec(trimmed))) out = code === "ja" ? m[1] + "がリストにあるあなたへ" : pick({ en: "Because " + m[1] + " is on your list", pt: "Porque " + m[1] + " está na sua lista", fr: "Parce que " + m[1] + " est dans votre liste", it: "Perché " + m[1] + " è nella tua lista", de: "Weil " + m[1] + " auf deiner Liste ist", ko: "내 목록의 " + m[1] + " 기반 추천", tr: m[1] + " listende olduğu için", hi: "क्योंकि " + m[1] + " आपकी लिस्ट में है", vi: "Vì " + m[1] + " có trong danh sách của bạn", zh: "因为 " + m[1] + " 在你的列表中" });
        else if ((m = /^Continuar desde (.+)$/.exec(trimmed))) out = pick({ en: "Continue from ", ja: "続きから ", pt: "Continuar de ", fr: "Reprendre à ", it: "Riprendi da ", de: "Weiter ab ", ko: "이어서 보기: ", tr: "Şuradan devam et: ", hi: "यहाँ से जारी रखें: ", vi: "Tiếp tục từ ", zh: "继续播放 " }) + m[1];
        else if ((m = /^Episodio (\d+) · (.+)$/.exec(trimmed))) out = translate("Episodio " + m[1], code) + " · " + m[2];
        else if ((m = /^Se estrena en (.+)$/.exec(trimmed))) out = pick({ en: "Premieres in ", ja: "公開まで ", pt: "Estreia em ", fr: "Sortie dans ", it: "Esce tra ", de: "Startet in ", ko: "공개까지 ", tr: "Yayına kalan: ", hi: "प्रीमियर में बाकी: ", vi: "Phát sóng sau ", zh: "即将播出：" }) + m[1];
        else if ((m = /^Elegido para (.+)$/.exec(trimmed))) out = N[7].replace("{n}", m[1]);
        else if ((m = /^(\d+) días$/.exec(trimmed))) out = N[8].replace("{n}", m[1]);
        if (out) return text.replace(trimmed, () => out);
        if (/ · /.test(trimmed)) { const parts = trimmed.split(" · "), done = parts.map((x) => translate(x, code)); if (done.join() !== parts.join()) return text.replace(trimmed, () => done.join(" · ")); }
      }
    }
    if (index > 0) { // numbers and dates written the way the language writes them
      let m; const MES = "enero febrero marzo abril mayo junio julio agosto septiembre octubre noviembre diciembre".split(" "), tr = (k) => (translations.get(k) || [])[index];
      if ((m = /^(\d+),(\d+) h$/.exec(trimmed)) && /^(en|ja)$/.test(code)) return text.replace(trimmed, () => m[1] + "." + m[2] + " h");
      if ((m = /^(\d+) (estrenos hoy|min por episodio)$/.exec(trimmed)) && tr(m[2])) return text.replace(trimmed, () => m[1] + " " + tr(m[2]));
      if ((m = /^faltan (\d+) para el nivel (\d+)$/i.exec(trimmed))) { const f = { en: "{a} to level {b}", ja: "レベル{b}まであと{a}", pt: "faltam {a} para o nível {b}", fr: "encore {a} pour le niveau {b}", it: "{a} al livello {b}", de: "noch {a} bis Level {b}", ko: "레벨 {b}까지 {a}", tr: "Seviye {b} için {a} kaldı", hi: "लेवल {b} तक {a} बाकी", vi: "còn {a} để lên cấp {b}", zh: "距离 {b} 级还差 {a}" }[code] || "{a} to level {b}"; if (f) return text.replace(trimmed, () => f.replace("{a}", m[1]).replace("{b}", m[2])); }
      if ((m = /^Racha actual: (\d+) días?$/.exec(trimmed)) && tr("Racha actual")) { const d = translate(m[1] + " días", code).replace(/^1 days$/, "1 day"); return text.replace(trimmed, () => tr("Racha actual") + ": " + d); }
      if (trimmed === "1 día") return text.replace(trimmed, () => translate("1 días", code).replace(/^1 days$/, "1 day").replace(/^1 Tage$/, "1 Tag"));
      if ((m = /^Ep\. ?(\d+) en (.+)$/.exec(trimmed))) { const f = { en: "Ep. {a} in {b}", ja: "第{a}話まで{b}", pt: "Ep. {a} em {b}", fr: "Ép. {a} dans {b}", it: "Ep. {a} tra {b}", de: "Folge {a} in {b}", ko: "{a}화 · {b} 후", tr: "{a}. bölüm {b} sonra", hi: "एपिसोड {a} {b} में", vi: "Tập {a} sau {b}", zh: "第 {a} 集 {b} 后" }[code] || "Ep. {a} in {b}"; if (f) { const D = { en: ["day", "days"], ja: ["日", "日"], pt: ["dia", "dias"], fr: ["jour", "jours"], it: ["giorno", "giorni"], de: ["Tag", "Tagen"], ko: ["일", "일"], tr: ["gün", "gün"], hi: ["दिन", "दिन"], vi: ["ngày", "ngày"], zh: ["天", "天"] }[code] || ["day", "days"]; const b = m[2].replace(/(\d+) (?:días?|days?)/, (_, n) => n + " " + D[+n === 1 ? 0 : 1]).replace(" y ", " "); return text.replace(trimmed, () => f.replace("{a}", m[1]).replace("{b}", b)); } }
      if ((m = /^Desde (.+)$/.exec(trimmed)) && tr("Desde")) return text.replace(trimmed, () => tr("Desde") + " " + m[1]);
      if ((m = /^(\d{1,2}) de ([a-z]+)(?: de (\d{4}))?$/.exec(trimmed)) && MES.includes(m[2])) { try { const d = new Date(+(m[3] || 2024), MES.indexOf(m[2]), +m[1]); return text.replace(trimmed, () => new Intl.DateTimeFormat(code, m[3] ? { day: "numeric", month: "long", year: "numeric" } : { day: "numeric", month: "long" }).format(d)); } catch {} }
    }
    { const m = /^Episodio (\d+) · (.+)$/.exec(trimmed); if (m && index > 0) { const w = { en: "Episode", ja: "エピソード", pt: "Episódio", fr: "Épisode", it: "Episodio", de: "Folge", ko: "에피소드", tr: "Bölüm", hi: "एपिसोड", vi: "Tập", zh: "第" }[code]; if (w) return text.replace(trimmed, () => (code === "zh" ? "第 " + m[1] + " 集" : w + " " + m[1]) + " · " + m[2]); } }
    const episode = /^(?:(Episodio) (\d+)|(\d+) (episodios))$/.exec(trimmed);
    if (episode && index >= 0) {
      const termKey = episode[1] || episode[4];
      const term = ((code === "vi" || code === "zh") && EXT_LOC_VIZH.get(termKey)?.[code]) || ((code === "ko" || code === "tr" || code === "hi") && EXT_LOC.get(termKey)?.[code]) || translations.get(termKey)?.[index] || translations.get(termKey)?.[1];
      if (term) return text.replace(trimmed, (value) => value.replace(termKey, () => term));
    }
    return text;
  };
  const tag = (l) => { let ui = "es"; try { ui = language(); } catch {} return ui !== "es" && typeof l === "string" && /^es\b/i.test(l) ? ui : l; };
  for (const k of ["DateTimeFormat", "RelativeTimeFormat", "NumberFormat"]) { const O = Intl[k]; Intl[k] = new Proxy(O, { construct: (t, [l, ...r]) => new t(tag(l), ...r), apply: (t, self, [l, ...r]) => t(tag(l), ...r) }); }
  for (const [P, ks] of [[Date.prototype, ["toLocaleDateString", "toLocaleTimeString", "toLocaleString"]], [Number.prototype, ["toLocaleString"]]]) for (const k of ks) { const o = P[k]; P[k] = function (l, ...r) { return o.call(this, tag(l), ...r); }; }
  const set = (code, opts = {}) => {
    if (!supported(code)) return;
    const prev = language();
    settings.uiLang = code;
    try {
      if (window.GL) {
        const hadDub = localStorage.getItem("gl:dubLang");
        if (!hadDub || (!opts.keepDub && code !== prev)) GL.set("dubLang", code);
      }
      // Spanish keeps whatever the viewer chose: Japanese audio with Spanish subtitles is the common case.
      if (!opts.keepMode && code !== prev && !/^es(?:-|$)/.test(code)) {
        settings.lang = /^(ja|vi|ko|zh|tr)$/.test(code) ? "sub" : "dub";
      }
      if (code === "vi") {
        // Vietnamese users get auto-translated burned-in hardsubs enabled by default across every category.
        delete settings.subsOff;
        if (window.GL) GL.set("hardsub", true);
        try { localStorage.setItem("yoru:rpHardsubV2", "true"); } catch {}
      }
    } catch {}
    saveSettings();
    document.documentElement.lang = code;
  };
  const mount = (host) => {
    if (!host || host.querySelector(".app-language-row")) return;
    // In-page list instead of a <select>: the WebView's native popup is an unstyled grey Android dialog.
    const label = document.createElement("div");
    label.className = "app-language-row";
    label.setAttribute("translate", "no");
    const text = document.createElement("span");
    text.textContent = translate("Idioma de la app");
    const list = document.createElement("div");
    list.className = "app-language-list";
    list.setAttribute("role", "radiogroup");
    list.setAttribute("aria-label", text.textContent);
    for (const [code, name] of locales) {
      const b = document.createElement("button");
      const on = code === language();
      b.type = "button"; b.lang = code; b.textContent = name;
      b.setAttribute("role", "radio"); b.setAttribute("aria-checked", String(on));
      b.onclick = () => {
        list.querySelectorAll("button").forEach((x) => x.setAttribute("aria-checked", String(x === b)));
        let go = label.querySelector(".app-language-go");
        if (code === language()) { go && go.remove(); return; }
        if (!go) { go = document.createElement("button"); go.type = "button"; go.className = "app-language-go"; label.append(go); }
        // the new language applies on a fresh start, with cached catalogue text cleared so nothing old shows
        go.textContent = translate("Reiniciar ahora", code);
        go.onclick = () => { set(code); try { sessionStorage.clear(); } catch {} location.reload(); };
      };
      list.append(b);
    }
    label.append(text, list);
    host.querySelector("header")?.after(label);
  };
  // One language for the app and its subtitles: what is chosen at the start (or in Ajustes) cannot drift apart.
  // MOB-08 closed by design (2026-11-30): the player menu still switches the live track for the current episode.
  const lock = () => { try { Object.defineProperty(settings, "subLang", { configurable: true, enumerable: true, get: language, set() {} }); } catch {} };
  lock(); addEventListener("DOMContentLoaded", lock);
  window.REOTAKU_LOCALE = { locales, language, translate, set, mount };
  addEventListener("DOMContentLoaded", () => { document.documentElement.lang = language(); });
})();
