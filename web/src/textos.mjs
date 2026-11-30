// Textos SEO de cada servicio: título, descripción (≈150 caracteres), texto ampliado, para quién y
// preguntas frecuentes. Se suman a los datos de datos.mjs (por slug) para llegar a ~500 palabras por página.
export const TEXTOS = {
  fiscal: {
    titulo: "Asesoría fiscal en Jaén para pymes y autónomos",
    desc: "Asesoría fiscal en Jaén: IVA, IRPF, Sociedades y planificación fiscal para pymes y autónomos. Le representamos ante Hacienda. Primera consulta gratis.",
    texto: [
      "Nuestra asesoría fiscal en Jaén se ocupa de todas las obligaciones tributarias de su empresa o de su actividad como autónomo: preparamos y presentamos el IVA, las retenciones, los pagos fraccionados, el Impuesto sobre Sociedades y la declaración de la Renta, y revisamos cada modelo antes de enviarlo a la Agencia Tributaria.",
      "Pero el asesoramiento fiscal no consiste solo en presentar impuestos. Le ayudamos a planificar con antelación: cuándo conviene invertir, cómo facturar, qué gastos son deducibles, qué forma jurídica le interesa o cómo plantear una herencia o una venta para pagar lo justo. Y si recibe una carta de Hacienda, un requerimiento o una inspección, le representamos y nos encargamos de la respuesta.",
      "Cada trimestre le recordamos qué documentación necesitamos y le adelantamos el resultado de sus impuestos antes de presentarlos, para que nunca haya sorpresas en la cuenta del banco. Y como llevamos también la contabilidad y la parte laboral de muchos clientes, la información fiscal está siempre coordinada con el resto de su empresa.",
    ],
    paraQuien: ["Autónomos en estimación directa o en módulos", "Pymes y sociedades limitadas", "Profesionales y comercio electrónico", "Particulares con patrimonio, alquileres o herencias"],
    faq: [
      ["¿Qué impuestos presenta un autónomo cada trimestre?", "Normalmente el IVA (modelo 303), el pago fraccionado del IRPF (modelo 130 o 131) y, si tiene trabajadores o alquila un local, las retenciones (modelos 111 y 115). Le decimos exactamente cuáles le corresponden."],
      ["¿Pueden revisar declaraciones de años anteriores?", "Sí. Revisamos los últimos ejercicios no prescritos y, si hay errores o deducciones que no se aplicaron, preparamos las declaraciones complementarias o la solicitud de rectificación."],
      ["¿Qué hago si me llega una carta de Hacienda?", "Envíenosla en cuanto la reciba, por WhatsApp o desde el área de cliente. Estudiamos qué pide, el plazo que tiene y preparamos la respuesta o las alegaciones."],
    ],
  },
  contable: {
    titulo: "Asesoría contable y cuentas anuales en Jaén",
    desc: "Llevamos la contabilidad de su empresa en Jaén: registro de facturas, cierres, cuentas anuales y libros oficiales, con informes claros cada trimestre.",
    texto: [
      "La contabilidad es la base de todas las decisiones de una empresa y de casi todas sus obligaciones. En nuestra asesoría contable en Jaén registramos sus facturas, bancos, nóminas y amortizaciones, cuadramos los saldos y le entregamos cada trimestre un balance y una cuenta de resultados que se entienden.",
      "Al final del ejercicio preparamos el cierre contable, las cuentas anuales y su depósito en el Registro Mercantil, y legalizamos los libros oficiales. Como la contabilidad y los impuestos los lleva el mismo equipo, todo cuadra: lo que se declara a Hacienda coincide con lo que dicen sus libros. Y toda la documentación queda disponible en su área de cliente, ordenada por ejercicios.",
      "Además de cumplir, la contabilidad le sirve para decidir: con los datos al día puede saber qué líneas de negocio son rentables, cómo evoluciona su margen o si puede afrontar una inversión. Le explicamos los números sin tecnicismos y le avisamos cuando algo se sale de lo normal.",
    ],
    paraQuien: ["Sociedades limitadas y anónimas", "Autónomos que necesitan contabilidad completa", "Comunidades de bienes y asociaciones", "Empresas que quieren control trimestral de resultados"],
    faq: [
      ["¿Cómo les envío las facturas?", "Como le resulte más cómodo: desde el área de cliente o la app (en PDF o en foto), por correo o en papel en la oficina de la Avenida de Granada."],
      ["¿Cuándo hay que depositar las cuentas anuales?", "Las cuentas se aprueban en los seis meses siguientes al cierre y se depositan en el Registro Mercantil en el mes siguiente a su aprobación. Nosotros le avisamos de cada plazo."],
      ["¿Puedo ver cómo va mi empresa durante el año?", "Sí. Cada trimestre le enviamos el balance y la cuenta de resultados, y podemos revisarlos juntos para tomar decisiones."],
    ],
  },
  laboral: {
    titulo: "Asesoría laboral en Jaén: nóminas y contratos",
    desc: "Asesoría laboral en Jaén: nóminas, contratos, seguros sociales, altas y bajas, despidos e inspecciones de trabajo. Gestión completa de su plantilla.",
    texto: [
      "Gestionar personas implica nóminas, contratos, cotizaciones y una normativa que cambia cada año. Nuestra asesoría laboral en Jaén se encarga de todo el ciclo: altas y bajas en la Seguridad Social, contratos y prórrogas, nóminas y pagas extraordinarias, seguros sociales, finiquitos y certificados de empresa.",
      "Aplicamos su convenio colectivo con rigor y le avisamos de las novedades que le afectan: subidas del salario mínimo, cambios en la cotización, registro de jornada o planes de igualdad. Y si llega una inspección de trabajo, un despido o una reclamación, le acompañamos en la conciliación y en todo el procedimiento.",
      "Cada mes tendrá las nóminas y los seguros sociales en su área de cliente, y podrá consultarnos cualquier duda sobre vacaciones, permisos, bajas o contrataciones. Así se evita errores que suelen salir caros, como un contrato mal elegido o una cotización incorrecta.",
    ],
    paraQuien: ["Empresas con trabajadores por cuenta ajena", "Autónomos que contratan a su primer empleado", "Comercios y hostelería con contratos de temporada", "Empresas que necesitan revisar costes de personal"],
    faq: [
      ["¿Qué necesito para contratar a mi primer trabajador?", "Darse de alta como empresa en la Seguridad Social (código de cuenta de cotización), elegir el contrato y el convenio aplicable y dar de alta al trabajador antes de que empiece. Nosotros hacemos todos los trámites."],
      ["¿Cuándo tienen los trabajadores las nóminas?", "Las preparamos cada mes con antelación para que pueda pagarlas a tiempo, y las tiene disponibles en su área de cliente junto a los seguros sociales."],
      ["¿Qué hago ante una inspección de trabajo?", "Avísenos en cuanto reciba la citación. Preparamos la documentación (contratos, registro de jornada, nóminas) y le acompañamos en la comparecencia."],
    ],
  },
  juridico: {
    titulo: "Asesoría jurídica para empresas en Jaén",
    desc: "Asesoría jurídica para empresas en Jaén: contratos, sociedades, reclamaciones de deudas y procedimientos. Prevención y defensa de su negocio.",
    texto: [
      "Muchos problemas legales de una empresa se pueden evitar con un buen contrato o con una consulta a tiempo. Nuestra asesoría jurídica en Jaén trabaja con las pymes y los autónomos en lo mercantil y societario: constitución de sociedades, estatutos, juntas, ampliaciones de capital, entrada y salida de socios y responsabilidad de los administradores.",
      "Redactamos y revisamos contratos con clientes, proveedores, socios y arrendadores, reclamamos las facturas impagadas y, cuando hace falta, dirigimos el procedimiento judicial. Al conocer también su contabilidad y sus impuestos, damos un consejo jurídico que tiene en cuenta todo su negocio.",
      "Trabajamos de forma preventiva: revisamos con usted las decisiones importantes antes de tomarlas, para que cada operación tenga el respaldo jurídico adecuado. Y cuando surge un conflicto, buscamos primero una solución negociada, más rápida y económica que un juicio, sin renunciar a defender sus intereses hasta el final.",
    ],
    paraQuien: ["Sociedades y sus administradores", "Autónomos con contratos de cierta importancia", "Empresas con facturas impagadas", "Socios que quieren regular su relación"],
    faq: [
      ["¿Pueden reclamar una factura que no me pagan?", "Sí. Empezamos con un requerimiento formal y una negociación; si no da resultado, valoramos el procedimiento monitorio o la vía judicial más adecuada."],
      ["¿Necesito un pacto de socios?", "Si comparte la empresa con otras personas, es muy recomendable: regula la entrada y salida de socios, las decisiones importantes y qué pasa si alguien quiere vender."],
      ["¿Revisan un contrato antes de firmarlo?", "Sí, y es lo más recomendable. Le explicamos los riesgos y proponemos los cambios necesarios antes de la firma."],
    ],
  },
  "proteccion-de-datos": {
    titulo: "Protección de datos (RGPD) para empresas en Jaén",
    desc: "Adaptamos su empresa al RGPD y la LOPDGDD en Jaén: documentación, cláusulas, web, cookies, videovigilancia y brechas de seguridad.",
    texto: [
      "Toda empresa que trata datos de clientes, trabajadores o proveedores debe cumplir el Reglamento General de Protección de Datos (RGPD) y la Ley Orgánica de Protección de Datos (LOPDGDD). Nuestro servicio de protección de datos en Jaén adapta ese cumplimiento a la realidad de su negocio, sin documentos genéricos que nadie entiende.",
      "Analizamos qué datos trata, con qué finalidad y quién accede a ellos; preparamos el registro de actividades, las cláusulas y los contratos con encargados; revisamos su web, los formularios y las cookies; y le ayudamos con la videovigilancia, las campañas comerciales y las brechas de seguridad. Además, le acompañamos si un cliente ejerce sus derechos o si la Agencia de Protección de Datos le pide información.",
      "El cumplimiento no termina con la documentación: le ayudamos a mantenerlo actualizado cuando incorpora nuevos trabajadores, proveedores, herramientas o tratamientos, y formamos a su equipo para que sepa cómo actuar. Así la protección de datos deja de ser un trámite y se convierte en confianza para sus clientes.",
    ],
    paraQuien: ["Comercios, clínicas y despachos con datos de clientes", "Empresas con cámaras de videovigilancia", "Negocios con tienda online o formularios web", "Empresas que envían comunicaciones comerciales"],
    faq: [
      ["¿Es obligatorio adaptarse al RGPD?", "Sí, para cualquier empresa o autónomo que trate datos personales, aunque sea solo una lista de clientes. Las sanciones pueden ser importantes."],
      ["¿Qué necesita mi página web?", "Una política de privacidad, un aviso legal, una política de cookies con un sistema de consentimiento correcto y cláusulas informativas en cada formulario."],
      ["¿Qué hago si sufro una brecha de seguridad?", "Avísenos de inmediato: puede ser obligatorio comunicarla a la Agencia en 72 horas. Le ayudamos a valorar el riesgo y a notificarla."],
    ],
  },
  auditoria: {
    titulo: "Auditoría de cuentas en Jaén",
    desc: "Auditoría de cuentas en Jaén: auditoría legal y voluntaria, revisión de cuentas anuales e informes especiales, con rigor y explicaciones claras.",
    texto: [
      "La auditoría de cuentas da a socios, bancos, administraciones y clientes la seguridad de que la información financiera de una empresa es fiable. Realizamos auditoría de cuentas en Jaén tanto para las empresas obligadas por ley (por tamaño, por subvenciones recibidas o por contratar con la Administración) como para las que la piden de forma voluntaria.",
      "Planificamos el trabajo según su actividad y sus riesgos, verificamos saldos, operaciones y estimaciones, y emitimos el informe con total independencia. Además, le explicamos las incidencias que encontremos y le proponemos mejoras en sus procesos y controles internos, para que la auditoría le aporte valor más allá del informe.",
      "Nuestro equipo combina la experiencia en auditoría con el conocimiento de la contabilidad y la fiscalidad de las pymes de Jaén. Eso nos permite entender rápidamente su negocio, centrar el trabajo en lo importante y molestar lo menos posible a su equipo durante la revisión.",
    ],
    paraQuien: ["Empresas obligadas a auditar sus cuentas", "Empresas que han recibido subvenciones", "Sociedades con socios minoritarios o inversores", "Empresas que necesitan informes para bancos"],
    faq: [
      ["¿Mi empresa está obligada a auditarse?", "Con carácter general, si durante dos ejercicios seguidos supera dos de estos límites: 2.850.000 € de activo, 5.700.000 € de cifra de negocios o 50 trabajadores. También en otros casos, como ciertas subvenciones."],
      ["¿Cuánto tiempo lleva una auditoría?", "Depende del tamaño y de la organización de la empresa. Lo planificamos con usted para que el informe esté a tiempo para la aprobación de las cuentas."],
      ["¿Qué es una auditoría voluntaria?", "La que pide la propia empresa o sus socios sin estar obligada, para dar confianza a terceros o conocer mejor su situación."],
    ],
  },
  financiero: {
    titulo: "Asesoramiento financiero para empresas en Jaén",
    desc: "Asesoramiento financiero para pymes en Jaén: tesorería, financiación bancaria, líneas ICO, análisis de inversiones y planes de viabilidad.",
    texto: [
      "Una empresa rentable también puede tener problemas si se queda sin liquidez. Nuestro asesoramiento financiero en Jaén le ayuda a prever la tesorería de los próximos meses, a controlar cobros y pagos y a anticiparse a las necesidades de caja antes de que lleguen.",
      "Cuando necesita financiación, preparamos la documentación que piden los bancos, comparamos préstamos, pólizas y líneas ICO y le acompañamos en la negociación. Antes de una inversión importante analizamos su rentabilidad y su plazo de recuperación, y si va a pedir dinero a un banco o a un inversor, elaboramos el plan de viabilidad o de negocio.",
      "Como conocemos su contabilidad y sus impuestos, el análisis financiero parte de datos reales y actualizados. Le ayudamos a interpretar sus ratios de rentabilidad, endeudamiento y liquidez, y a convertirlos en decisiones concretas para que su empresa crezca con una estructura financiera sana.",
    ],
    paraQuien: ["Pymes que necesitan financiación o renegociar deudas", "Empresas con tensiones de tesorería", "Negocios que planean una inversión", "Emprendedores que presentan un plan de negocio"],
    faq: [
      ["¿Me ayudan a conseguir un préstamo?", "Preparamos la documentación y el plan que piden las entidades, comparamos ofertas y le acompañamos en la negociación. La concesión depende siempre del banco."],
      ["¿Qué es un plan de tesorería?", "Una previsión mes a mes de lo que va a cobrar y pagar, para saber con antelación si tendrá dinero suficiente y tomar medidas a tiempo."],
      ["¿Analizan si me conviene una inversión?", "Sí. Calculamos su rentabilidad, el plazo de recuperación y cómo afecta a su tesorería y a sus impuestos, con varios escenarios."],
    ],
  },
  administrativo: {
    titulo: "Gestión administrativa en Jaén: trámites y licencias",
    desc: "Gestión administrativa en Jaén: trámites ante organismos, notificaciones electrónicas, certificados, registros y licencias, con cada plazo controlado.",
    texto: [
      "Hoy casi todos los trámites con la Administración son electrónicos y tienen plazos muy cortos. Nuestra gestión administrativa en Jaén centraliza esas gestiones: solicitudes, escritos, certificados, inscripciones, licencias y comunicaciones con Hacienda, la Seguridad Social, la Junta de Andalucía o el Ayuntamiento.",
      "Vigilamos sus notificaciones electrónicas para que ningún requerimiento se quede sin contestar, le avisamos de los plazos y le informamos de cómo avanza cada expediente. Así evita desplazamientos y colas, y tiene la tranquilidad de que alguien controla cada trámite de principio a fin.",
      "Usted solo tiene que enviarnos la documentación desde el área de cliente o la app; nosotros nos ocupamos del resto y le avisamos cuando el trámite está terminado. Si un organismo pide algo más, se lo explicamos con claridad y le decimos exactamente qué hace falta.",
    ],
    paraQuien: ["Empresas y autónomos con trámites frecuentes", "Negocios que abren un local o cambian de actividad", "Quien necesita certificados o inscripciones", "Empresas que reciben notificaciones electrónicas"],
    faq: [
      ["¿Pueden recibir mis notificaciones electrónicas?", "Sí. Con su autorización revisamos su buzón electrónico y le avisamos de cada notificación y de su plazo."],
      ["¿Tramitan licencias de apertura?", "Le ayudamos con la declaración responsable o la licencia de actividad y coordinamos la documentación técnica que pida el Ayuntamiento."],
      ["¿Necesito certificado digital?", "Es muy recomendable. Le explicamos cómo obtenerlo y, si lo prefiere, actuamos como representantes en sus trámites."],
    ],
  },
  personalizado: {
    titulo: "Asesoría integral personalizada para empresas en Jaén",
    desc: "Servicio de asesoría a medida en Jaén: fiscal, contable, laboral y jurídico en un solo paquete, con un asesor de referencia y una cuota clara.",
    texto: [
      "Cada empresa es distinta y no todas necesitan lo mismo. Con el servicio personalizado diseñamos un paquete de asesoría integral a la medida de su negocio en Jaén: solo las áreas que necesita, coordinadas por un mismo equipo y con una cuota cerrada que conoce desde el principio.",
      "Tendrá un asesor de referencia que conoce su empresa, que coordina la parte fiscal, contable, laboral y jurídica y que le avisa de los plazos y de las novedades. Revisamos el servicio periódicamente para ajustarlo cuando su negocio crece o cambia, y tendrá toda la documentación y los mensajes en su área de cliente y en la app.",
      "Es la opción que eligen muchas pymes de Jaén cuando quieren dejar de coordinar a varios profesionales por separado. Con un único despacho, la información fluye entre áreas, se evitan duplicidades y usted gana tiempo para dedicarlo a su negocio.",
    ],
    paraQuien: ["Empresas que quieren un único interlocutor", "Negocios en crecimiento", "Autónomos que pasan a sociedad", "Empresas que cambian de asesoría"],
    faq: [
      ["¿Cómo se calcula la cuota?", "Según las áreas que incluya, el volumen de facturas y nóminas y la forma jurídica. Le damos un presupuesto cerrado antes de empezar."],
      ["¿Es complicado cambiar de asesoría?", "No. Nos coordinamos con su asesoría anterior para recoger la documentación y que el cambio no le dé trabajo."],
      ["¿Puedo ampliar el servicio más adelante?", "Sí, el servicio se revisa periódicamente y se adapta cuando su empresa lo necesita."],
    ],
  },
  seguros: {
    titulo: "Seguros para empresas y autónomos en Jaén",
    desc: "Seguros para empresas y autónomos en Jaén: responsabilidad civil, multirriesgo, flotas, vida, salud y hogar. Revisamos sus pólizas sin compromiso.",
    texto: [
      "Un siniestro sin la cobertura adecuada puede poner en riesgo años de trabajo. Como asesoría de seguros en Jaén analizamos los riesgos de su empresa, de su actividad profesional y de su patrimonio, y le recomendamos los seguros que realmente necesita, ni más ni menos.",
      "Trabajamos con aseguradoras y colaboradores de confianza para comparar coberturas y precios: responsabilidad civil, multirriesgo de comercio y oficina, flotas, ciberriesgos, accidentes, baja laboral, vida, salud y hogar. Revisamos sus pólizas actuales para eliminar duplicidades y le acompañamos en la gestión de los siniestros cuando más lo necesita.",
      "Revisamos sus seguros cada año junto con el resto de su empresa: si contrata trabajadores, compra un vehículo o cambia de local, adaptamos las coberturas. Así evita quedarse sin protección cuando su actividad cambia o seguir pagando por pólizas que ya no necesita.",
    ],
    paraQuien: ["Empresas y comercios con local o vehículos", "Autónomos y profesionales colegiados", "Familias que quieren proteger su patrimonio", "Propietarios de viviendas en alquiler"],
    faq: [
      ["¿Qué seguro necesita un autónomo?", "Depende de la actividad. Lo habitual es la responsabilidad civil profesional y, a menudo, un seguro de accidentes o de baja laboral. Se lo analizamos sin compromiso."],
      ["¿Pueden revisar las pólizas que ya tengo?", "Sí. Revisamos coberturas, capitales y precios para detectar duplicidades, carencias o posibles ahorros."],
      ["¿Me ayudan si tengo un siniestro?", "Sí, le acompañamos en la comunicación y en la gestión con la aseguradora hasta que se resuelve."],
    ],
  },
  emprendedores: {
    titulo: "Asesoría para emprendedores en Jaén",
    desc: "Asesoría para emprendedores en Jaén: alta de autónomo o constitución de sociedad, tarifa plana, ayudas y acompañamiento el primer año.",
    texto: [
      "Empezar un negocio exige tomar muchas decisiones en poco tiempo. Nuestra asesoría para emprendedores en Jaén le acompaña desde la idea hasta la primera factura: estudiamos la viabilidad, calculamos los costes de arranque y le recomendamos si le conviene empezar como autónomo o constituir una sociedad.",
      "Nos encargamos de los trámites de alta en Hacienda y en la Seguridad Social, de la constitución de la sociedad y de las licencias, y le informamos de las ayudas para emprender: tarifa plana, capitalización del paro y subvenciones de la Junta de Andalucía. Durante el primer año le acompañamos con la facturación, los impuestos y las dudas del día a día.",
      "Muchos negocios que hoy son clientes de ProPymes empezaron con nosotros desde el primer día. Sabemos qué dudas surgen al principio y cuáles son los errores más habituales, y le ayudamos a evitarlos para que su proyecto arranque con una base sólida y en regla.",
    ],
    paraQuien: ["Personas que van a darse de alta como autónomas", "Socios que quieren crear una sociedad limitada", "Desempleados que quieren capitalizar el paro", "Negocios en su primer año de actividad"],
    faq: [
      ["¿Me conviene ser autónomo o crear una sociedad?", "Depende de los beneficios previstos, del riesgo de la actividad y de si hay socios. Hacemos los números con usted antes de decidir."],
      ["¿Qué es la tarifa plana de autónomos?", "Una cuota reducida a la Seguridad Social durante los primeros meses de actividad. Le decimos si puede acogerse y la solicitamos con el alta."],
      ["¿Cuánto se tarda en constituir una sociedad?", "Con la documentación preparada, unos pocos días. Coordinamos la notaría, el registro y el alta en Hacienda."],
    ],
  },
  subvenciones: {
    titulo: "Gestión de subvenciones y ayudas en Jaén",
    desc: "Gestión de subvenciones en Jaén: buscamos ayudas europeas, estatales, de la Junta de Andalucía y locales, preparamos la solicitud y la justificación.",
    texto: [
      "Cada año se convocan ayudas y subvenciones para digitalizar empresas, contratar, invertir, emprender o mejorar la eficiencia energética, pero muchas se pierden por no conocerlas a tiempo o por errores en la solicitud. Nuestra gestión de subvenciones en Jaén vigila las convocatorias y le avisa de las que encajan con su empresa.",
      "Preparamos la memoria, el presupuesto y toda la documentación, presentamos la solicitud en plazo y, una vez concedida, nos encargamos de la justificación: facturas, pagos y cuenta justificativa. Así reduce el riesgo de tener que devolver la ayuda y puede centrarse en el proyecto que quiere financiar.",
      "Trabajamos con ayudas de muy distinto tipo: digitalización, contratación, inversión productiva, comercio, eficiencia energética o emprendimiento. Antes de solicitar nada estudiamos con usted si la ayuda le compensa, qué obligaciones conlleva y qué documentación tendrá que conservar durante los años siguientes.",
    ],
    paraQuien: ["Empresas que invierten o se digitalizan", "Autónomos y emprendedores", "Empresas que van a contratar", "Negocios con proyectos de eficiencia energética"],
    faq: [
      ["¿Qué subvenciones hay para mi empresa?", "Depende de su sector, tamaño y proyecto. Revisamos las convocatorias europeas, estatales, de la Junta de Andalucía y locales y le decimos cuáles encajan."],
      ["¿Qué pasa si no justifico bien una ayuda?", "La Administración puede pedir que la devuelva con intereses. Por eso preparamos la justificación con el mismo cuidado que la solicitud."],
      ["¿Gestionan el Kit Digital?", "Sí, le ayudamos con las ayudas de digitalización disponibles en cada momento."],
    ],
  },
};
