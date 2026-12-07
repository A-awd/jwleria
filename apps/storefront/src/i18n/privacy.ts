import type { Locale } from '../contracts/catalog';

export const privacyCopy: Record<Locale, {
  title: string;
  lead: string;
  analyticsTitle: string;
  analytics: string;
  data: string;
  controlsTitle: string;
  controls: string;
  externalTitle: string;
  external: string;
  googleInfo: string;
  notice: string;
  more: string;
  accept: string;
  reject: string;
  manage: string;
}> = {
  ar: {
    title: 'سياسة الخصوصية',
    lead: 'نحترم خصوصيتك. لا نحمّل Google Analytics لقياس الزيارات إلا بعد موافقتك.',
    analyticsTitle: 'قياس الزيارات',
    analytics: 'إذا وافقت، نستخدم Google Analytics 4 لقياس مشاهدات الصفحات والتمرير والنقر على الروابط الخارجية لفهم استخدام الموقع وتحسينه. أوقفنا قياس الإعلانات وأحداث الشراء والبحث وتفاعلات النماذج والفيديو والتنزيلات. لا نرسل إلى Google الاسم أو البريد أو رقم الهاتف أو نصوص الاستفسارات.',
    data: 'قد تعالج Google معلومات استخدام الموقع وبعض معلومات المتصفح والجهاز ومصدر الزيارة وفق إعدادات الخدمة. فعّلنا إخفاء عناوين البريد الإلكتروني وقيم مفاتيح شائعة في عناوين URL قبل جمعها. وتُحفظ موافقتك أو رفضك للتحليلات في التخزين المحلي لمتصفحك.',
    controlsTitle: 'اختيارك',
    controls: 'يمكنك قبول التحليلات أو رفضها، وتغيير اختيارك لاحقًا من رابط «إعدادات ملفات الارتباط» أسفل الموقع. رفض التحليلات لا يمنع تصفح المنتجات أو استخدام روابطها.',
    externalTitle: 'روابط خارجية',
    external: 'قد تفتح روابط المنتجات مواقع العلامات التجارية. تخضع زيارتك لتلك المواقع لسياساتها وإعداداتها الخاصة.',
    googleInfo: 'معلومات Google عن استخدام البيانات من المواقع التي تستخدم خدماتها',
    notice: 'نستخدم قياسًا اختياريًا للزيارات لتحسين الموقع. لن يبدأ Google Analytics إلا إذا اخترت القبول.',
    more: 'المزيد',
    accept: 'السماح بالتحليلات',
    reject: 'رفض التحليلات',
    manage: 'إعدادات ملفات الارتباط',
  },
  en: {
    title: 'Privacy policy',
    lead: 'We respect your privacy. Google Analytics is not loaded for visitor measurement unless you agree.',
    analyticsTitle: 'Visitor measurement',
    analytics: 'If you agree, we use Google Analytics 4 to measure page views, scrolling, and clicks on external links so we can understand and improve the site. Advertising measurement, purchase events, site-search terms, form interactions, video interactions, and downloads are disabled. We do not send names, email addresses, phone numbers, or inquiry text to Google.',
    data: 'Google may process site-usage information and some browser, device, and referral information under the service settings. We enabled redaction for email addresses and common URL parameter values before collection. Your analytics choice is stored in your browser’s local storage.',
    controlsTitle: 'Your choice',
    controls: 'You can accept or reject analytics and change your choice later using “Cookie settings” in the site footer. Rejecting analytics does not limit product browsing or product links.',
    externalTitle: 'External links',
    external: 'Product links may open brand websites. Your visit to those sites is governed by their own policies and settings.',
    googleInfo: 'How Google uses information from sites that use its services',
    notice: 'We use optional visitor measurement to improve the site. Google Analytics will load only if you choose to accept.',
    more: 'Details',
    accept: 'Allow analytics',
    reject: 'Reject analytics',
    manage: 'Cookie settings',
  },
  fr: {
    title: 'Politique de confidentialité',
    lead: 'Nous respectons votre vie privée. Google Analytics n’est chargé pour mesurer les visites qu’après votre accord.',
    analyticsTitle: 'Mesure des visites',
    analytics: 'Si vous acceptez, nous utilisons Google Analytics 4 pour mesurer les pages consultées, le défilement et les clics vers des liens externes afin de comprendre et d’améliorer le site. La mesure publicitaire, les achats, les recherches sur le site, les interactions avec les formulaires et les vidéos ainsi que les téléchargements sont désactivés. Nous n’envoyons à Google ni nom, ni adresse e-mail, ni numéro de téléphone, ni texte de demande.',
    data: 'Google peut traiter des informations d’utilisation du site ainsi que certaines informations sur le navigateur, l’appareil et la provenance de la visite, selon les réglages du service. Nous avons activé la suppression des adresses e-mail et de valeurs courantes de paramètres URL avant leur collecte. Votre choix concernant les statistiques est enregistré dans le stockage local de votre navigateur.',
    controlsTitle: 'Votre choix',
    controls: 'Vous pouvez accepter ou refuser les statistiques, puis modifier votre choix via « Paramètres des cookies » en bas du site. Le refus ne limite pas la consultation des produits ni l’accès à leurs liens.',
    externalTitle: 'Liens externes',
    external: 'Les liens des produits peuvent ouvrir les sites des marques. Votre visite de ces sites relève de leurs propres politiques et paramètres.',
    googleInfo: 'Comment Google utilise les informations des sites qui utilisent ses services',
    notice: 'Nous utilisons une mesure facultative des visites pour améliorer le site. Google Analytics ne sera chargé qu’après votre accord.',
    more: 'En savoir plus',
    accept: 'Autoriser les statistiques',
    reject: 'Refuser les statistiques',
    manage: 'Paramètres des cookies',
  },
  es: {
    title: 'Política de privacidad',
    lead: 'Respetamos tu privacidad. Google Analytics no se carga para medir visitas hasta que des tu consentimiento.',
    analyticsTitle: 'Medición de visitas',
    analytics: 'Si aceptas, usamos Google Analytics 4 para medir las páginas vistas, el desplazamiento y los clics en enlaces externos, y así entender y mejorar el sitio. La medición publicitaria, las compras, las búsquedas del sitio, las interacciones con formularios y vídeos y las descargas están desactivadas. No enviamos a Google nombres, correos electrónicos, teléfonos ni textos de consultas.',
    data: 'Google puede procesar información sobre el uso del sitio y algunos datos del navegador, dispositivo y origen de la visita según la configuración del servicio. Activamos la eliminación de direcciones de correo y de valores de parámetros URL comunes antes de recopilar los datos. Tu elección sobre analítica se guarda en el almacenamiento local de tu navegador.',
    controlsTitle: 'Tu elección',
    controls: 'Puedes aceptar o rechazar la analítica y cambiar tu elección más tarde desde «Configuración de cookies» al pie del sitio. Rechazarla no limita la navegación por productos ni sus enlaces.',
    externalTitle: 'Enlaces externos',
    external: 'Los enlaces de productos pueden abrir sitios de las marcas. Tu visita a esos sitios se rige por sus propias políticas y configuración.',
    googleInfo: 'Cómo usa Google la información de los sitios que utilizan sus servicios',
    notice: 'Usamos medición opcional de visitas para mejorar el sitio. Google Analytics solo se cargará si aceptas.',
    more: 'Más información',
    accept: 'Permitir analítica',
    reject: 'Rechazar analítica',
    manage: 'Configuración de cookies',
  },
};
