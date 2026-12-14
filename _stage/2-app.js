'use strict';
const ALL=(window.D_ART||[]).concat(window.D_PPL||[]);
const $=id=>document.getElementById(id),fmt=n=>new Intl.NumberFormat('ar-EG').format(n);
const mfmt=new Intl.DateTimeFormat('ar-EG-u-ca-gregory',{day:'numeric',month:'long'});
const dm=(m,d)=>mfmt.format(new Date(2000,m-1,d));
const collator=new Intl.Collator('ar');
function normalize(s){return String(s||'').normalize('NFKD').replace(/[\u064B-\u065F\u0670\u0640]/g,'').replace(/[أإآٱ]/g,'ا').replace(/ة/g,'ه').replace(/ى/g,'ي').replace(/[٠-٩]/g,c=>c.charCodeAt(0)-1632).replace(/[۰-۹]/g,c=>c.charCodeAt(0)-1776).toLowerCase().trim()}
const CATS=[['all','الكل'],['art','فنانون'],['lead','قادة وملوك وأمراء'],['scholar','علماء'],['egy','مشاهير مصريون'],['extra','كومبارس مصريون']];
const BADGE={art:'فنان',lead:'قائد',scholar:'عالم',egy:'مصري',extra:'كومبارس'};
ALL.forEach((a,i)=>{a.i=i;a.jobs=(a.p||'').split('،').map(s=>s.trim()).filter(Boolean);a.key=normalize([a.n,a.k,a.c,a.p,a.b,a.d].join(' '))});
let cat='all',country='',limit=24,filtered=[];
const rangeIds=['birthFrom','birthTo','deathFrom','deathTo'];
function rangeMatch(year,from,to){if(!from&&!to)return true;if(!year)return false;return (!from||year>=Number(from))&&(!to||year<=Number(to))}
function el(tag,cls,text){const n=document.createElement(tag);if(cls)n.className=cls;if(text!==undefined)n.textContent=text;return n}
function photoEl(a,cls,w,h){
  const wrap=el('span',cls==='sg-ph'?'sg-ph-wrap':'');
  if(a.ph){const img=document.createElement('img');img.className=cls;img.src=a.ph;img.alt=cls==='sg-ph'?'':'صورة '+a.n;img.loading='lazy';img.decoding='async';if(w)img.width=w;if(h)img.height=h;
    img.onerror=()=>{const m=el('span',cls==='sg-ph'?'sg-mono':'monogram',a.n?a.n[0]:'؟');img.replaceWith(m)};
    return img}
  return el('span',cls==='sg-ph'?'sg-mono':'monogram',a.n?a.n[0]:'؟');
}

const POSTS_KEYS={"عبد الوهاب خليل":1,"محمد ريحان":1,"محمد فريد":1,"رياض شرارة":1,"ناجي جبر":1,"ملك سكر":1,"عبد الوهاب الجراح":1,"ياسين أرناؤوط":1,"بسام لطفي":1,"مظهر أبو النجا":1,"نجوى أبو النجا":1,"نادية صالح":1,"عفاف عبد الرازق":1,"سمير الملا":1,"زبيدة ثروت":1,"فايزة عبد الجواد":1,"المرسي أبو العباس":1,"رؤوف مصطفى":1,"فوزية عزت":1,"محيي الدين عبد المحسن":1,"أحمد كمالي":1,"شعبان حسين":1,"سعيد صالح":1,"فاروق نجيب":1,"عايدة الشاعر":1,"محمد رفعت":1,"نوال أبو الفتوح":1,"محمد حمزة":1,"فؤاد خليل":1,"مدحت غالي":1,"صلاح يحيى":1,"أحمد سمير":1,"محمد عناني":1,"عبد الغفار عودة":1,"كمال الحلو":1,"نقولا أبو سمح":1,"فدوى عبيد":1,"إيلي شويري":1,"صبحي عيط":1,"نصر شما":1,"خالد تاجا":1,"علي مدراتي":1,"شوشو":1,"منير عبد النور":1,"محمود الشاذلي":1,"سمير حلمي":1,"نجاح العبد الله":1,"يوسف شويري":1,"هاني الروماني":1,"محمود القلعاوي":1,"محسنة توفيق":1,"أماني جادو":1,"إيهاب خورشيد":1,"عادل هاشم":1,"كوثر العسال":1,"وحيد سيف":1,"حمزة الشيمي":1,"علي حسنين":1,"نجوى الموجي":1,"ممدوح شكري":1,"فتحي عبد الستار":1,"رأفت راجي":1,"توفيق الكردي":1,"وردة الجزائرية":1,"هدى شعراوي":1,"فريال كريم":1,"إلياس الرحباني":1,"عبد الرحمن الأبنودي":1,"جورج سيدهم":1,"سمير الإسكندراني":1,"شويكار":1,"ماهر العطار":1,"ليلى نصر":1,"عواطف تكلا":1,"محمد العزبي":1,"عبد الحميد أنيس":1,"آمال فريد":1,"سعيد عبد الغني":1,"ليلى فهمي":1,"عطية عويس":1,"هالة الشواربي":1,"نادية عزت":1,"أحمد عبد الهادي":1,"سمير ولي الدين":1,"أماني ناشد":1,"وفيق فهمي":1,"نبيلة السيد":1,"عادل نصيف":1,"محمود العراقي":1,"شكيب غنام":1,"محمد طحاوي":1,"نزهة يونس":1,"إبراهيم مرعشلي":1,"ليلى كرم":1,"نبيهة لطفي":1,"عبد الله حمصي":1,"نادية لطفي":1,"سمير غانم":1,"سهير البابلي":1,"حلمي بكر":1,"ليلى رستم":1,"ثريا إبراهيم":1,"جلال عيسى":1,"عصمت محمود":1,"أمين بكير":1,"رجاء حسين":1,"محمد سلطان":1,"إلهام زكي":1,"خيرية أحمد":1,"سهير الباروني":1,"محمد نوح":1,"نبيل الهجرسي":1,"محمد أبو الحسن":1,"كمال صلاح الدين":1,"نبيل بدر":1,"بهجت قمر":1,"عبد الغني ناصر":1,"سيد الملاح":1,"رجاء سراج":1,"ماجد جميل عبد الرازق":1,"سليم كلاس":1,"محمد الشماط":1,"أمين الخياط":1,"أديب قدورة":1,"عائشة نانا":1,"سهام شماس":1,"سمير صبري":1,"حسن حسني":1,"كريمان":1,"سهام فتحي":1,"منى بدر":1,"خالد الأمير":1,"فؤاد أحمد":1,"سيد عبد الكريم":1,"محمود أبو زيد":1,"نادية النقراشي":1,"حسن كامي":1,"حسن حافظ":1,"الضيف أحمد":1,"زكريا موافي":1,"عبد اللطيف التلباني":1,"أحمد ثروت":1,"إبراهيم خان":1,"أحمد عقل":1,"أحمد حجازي":1,"اعتماد خورشيد":1,"رياض شحرور":1,"سهيل عرفة":1,"إيلي صنيفر":1,"جوزيف نانو":1,"هنري غوراييب":1,"أنطوان كرباج":1,"عثمان محمد علي":1,"سلوى سعيد":1,"عدنان بركات":1,"عدنان عجلوني":1,"محمود جبر":1,"نادر أبو الفتوح":1,"سيد عزمي":1,"عايد الرباط":1,"منير التوني":1,"وحيد عزت":1,"عادل أمين":1,"حسن حسين":1,"رشاد عثمان":1,"عصام مصطفى":1,"السيد راضي":1,"برلنتي عبد الحميد":1,"فاتن الشوباشي":1,"محمود عفت":1,"بحر أبو جريشة":1,"يوسف فخر الدين":1,"إيهاب نافع":1,"ارام تيغران":1,"عبد الرحمن آل رشي":1,"نبيه أبو الحسن":1,"أحمد سالم القصاب":1,"جلال خوري":1,"محمد جمال":1,"فايزة أحمد":1,"حسن يوسف":1,"عزت العلايلي":1,"رجاء الجداوي":1,"كريمة مختار":1,"جلال الشرقاوي":1,"عبد الرحمن أبو زهرة":1,"كريمة":1,"مصطفى الكواوي":1,"محمود التوني":1,"مختار أمين":1,"صلاح فايز":1,"عبد العزيز مكيوي":1,"علي الشريف":1,"عبد الله عبد العزيز":1,"بدر الدين جمجوم":1,"عبد السلام محمد":1,"حسن المليجي":1,"عزت عوض الله":1,"أنور العسكري":1,"محرم فؤاد":1,"نادية جمال":1,"زين العشماوي":1,"ليلى يسري":1,"عزت المشد":1,"ميشيل المصري":1,"صباح فخري":1,"ميشال طعمة":1,"ماجد أفيوني":1,"ليلى حكيم":1,"وليم حسواني":1,"إدوار الهاشم":1,"عبد الحليم حافظ":1,"سعاد حسني":1,"أحمد زكي":1,"حسين السيد":1,"كمال الطويل":1,"شفيقة":1,"سحر":1,"كروان":1,"محمد سعد":1,"عبد العظيم محمد":1,"حسن البارودي":1,"محمود صبح":1,"فايز حلاوة":1,"محمود رضا (ممثل)":1,"محمود سعد":1,"أبو بكر خيرت":1,"أحمد علي":1,"وداد عرفي":1,"مختار حسين":1,"محمد التابعي":1,"محمد عثمان":1,"شعبان عبد الرحيم":1,"محمود الشريف":1,"ملك إسماعيل":1,"يوسف المنيلاوي":1,"زكريا الحجاوي":1,"حسن عبد السلام (ممثل)":1,"عمر الجيزاوي":1,"صالح عبد الحي":1,"علي الدرويش":1,"حسن عبد الوهاب":1,"أنور البابا":1,"بكري الكردي":1,"أمينة شريف":1,"عبد العزيز حمدي":1,"همت مصطفى":1,"يوسف شوقي":1,"وليد غلمية":1,"وضاح شبلي":1,"هدى شمس الدين":1,"مصطفى درويش (ممثل مواليد 1969)":1,"يوسف داود":1,"أمين حسنين":1,"يوسف جريس":1,"يسر توفيق":1,"وسيم طبارة":1,"وصفي المالح":1,"هناء الصافي":1,"نعيمة المصرية":1,"هبة الزياد":1,"نوري إسكندر":1,"نهاد طربيه":1,"نظيمة إبراهيم":1,"نزار مروة":1,"نادية فهمي (مطربة)":1,"نجوى قاسم":1,"ياسر شعبان":1,"نجيب نجم":1,"نبوية السيد":1,"ناعسة الجندي":1,"هدى درويش":1,"موفق الخاني":1,"ميرفت عفيفي":1,"ميشال ثابت":1,"ميخائيل رومان":1,"ميرفت سعيد":1,"مها حسني":1,"ميشيل ويردي":1,"ملك محمد":1,"مطر محمد":1,"منى مرعشلي":1,"مصطفى ماهر":1,"مها الجابري":1,"مها بيرقدار":1,"مروان السباعي":1,"مديحة عبد الحليم":1,"محمود مبسوط":1,"محمود خليل راشد":1,"مصطفى نجيب":1,"محمد مصطفى سامي":1,"مصطفى طه":1,"محمد فليفل":1,"محمد عبده صالح":1,"محمد عبد الرحيم المسلوب":1,"محمد شيخو":1,"محمد الهلباوي":1,"محمد طرقجي":1,"محمد حلاوة":1,"محمد العربي":1,"محمد الشويحي":1,"محمد البكار":1,"متقال القناوي":1,"محمد العجوز":1,"ماري جياترا ليمو":1,"مارون النقاش":1,"ماري جبران":1,"ماجدة عاصم":1,"ماجدة أبو هيف":1,"كوتشوك هانم":1,"لولا عبده":1,"كمال عبد الحليم":1,"عزيزة أمير":1,"فتحية أحمد":1,"سعاد مكاوي":1,"كامل نجمي":1,"فهد كعيكاتي":1,"فكرى بطرس":1,"قصي عبطيني":1,"فكتوريا كوهين":1,"فكتوريا حبيقة":1,"فريدة عرمان":1,"فاروجان خدشيان":1,"فؤاد عبد المجيد":1,"فؤاد حلمي":1,"فؤاد اسبير":1,"غاري غرابيديان":1,"غادة مردم بيك":1,"غدير الشعشاع":1,"عمر أميرلاي":1,"عفيف رضوان":1,"عطية شرارة":1,"عصمت رأفت":1,"عصام سليمان":1,"فوزية عبد العليم":1,"فايزة رشدي":1,"عزيز الشوان":1,"عزت الأمير":1,"عصام رجي":1,"عطيات الأبنودي":1,"علي الرواس":1,"محمود رشاد":1,"فؤاد راتب":1,"عبد الحليم نويرة":1,"عبد الحي حلمي":1,"عبده داغر":1,"عبد المنعم الحريري":1,"عبد الوهاب الحسكي":1,"عبد المنعم بسيوني":1,"عبد اللطيف البنا":1,"عبد الفتاح مصطفى":1,"عبد النبي محمد":1,"عبد الله شمس الدين":1,"عباس الدالي":1,"عبد النبي الرنان":1,"عبد الحميد الجندي":1,"طاهر مصطفى":1,"عبد الرحيم دويدار":1,"طارق علي حسن":1,"صفر علي":1,"صبحي عطري":1,"صالح الإسكندراني":1,"شوقي طنطاوي":1,"صوفي ثروت":1,"صلاح عرام":1,"صافيناز الجندي":1,"صادق فرعون":1,"سوزان تميم":1,"سمير يزبك":1,"سمير سرور":1,"سمير حنا":1,"سمير الحكيم":1,"زكي ناصيف":1,"رينيه بندلي":1,"رؤوف ذهني":1,"رياض كبرة":1,"سيد مصطفى (ملحن)":1,"سيد شطا":1,"شريفة فتحي":1,"عبد القادر المسيري":1,"عبد السلام الشريف":1,"صفاء حجازي":1,"سيف الله مختار":1,"سيد مغربي":1,"سي. كي. الكسندر":1,"سامي كلارك":1,"سليمان القرداحي":1,"سليم حانا":1,"سري الطمبورجي":1,"ستراك سركسيان":1,"سحر طه":1,"سعيد نصر سليم":1,"زوبة الكلوباتية":1,"سامي فهمي":1,"سامي خياط":1,"زكية حمدان":1,"زكية جورج":1,"ريمون جبارة":1,"رشاد فرج":1,"دليلة":1,"ربى الجمال":1,"رضوى أبو شادي":1,"رشا فاروق":1,"زوزو شكيب":1,"زكي طليمات":1,"زهرة العلا":1,"حمزة علاء الدين":1,"خليل مصطفى":1,"حمزه شكور":1,"داود عريقات":1,"حسين الشربيني":1,"داني بسترس":1,"حلمي هلالي":1,"جوزيف صقر":1,"حامد جوهر":1,"حسن جزولي":1,"حسين حلمي المانسترلي":1,"جورج نصر":1,"جمالات شيحة":1,"جورج فهد":1,"أبو العلا محمد":1,"إسكندر شلفون":1,"بولس سلامة":1,"جورج جرداق":1,"جورج الراسي":1,"جيزال خوري":1,"حسام الدين بريمو":1,"جان صليبا":1,"برلنتي حسن":1,"حسام رمزي":1,"توفيق المنجد":1,"أديس هارمنديان":1,"إبراهيم عبد الشفيع":1,"بسام سابا":1,"إبراهيم سعفان":1,"جابر أبو حسين":1,"حسن مظهر":1,"أديب الدايخ":1,"أحمد التوني":1,"بيار صادق":1,"ثريا عز الدين":1,"أحمد برين":1,"أحمد صبري النجريدي":1,"إبراهيم عرفة":1,"بيلا كشك":1,"آلان مرعب":1,"أميمة كامل":1,"إبريزا المعوشي":1,"جورج خوري":1,"أحمد حداد":1,"إبراهيم حجازي":1,"حفني أحمد حسن":1,"الآنسة سهام":1,"إبراهيم جكلة":1,"أديب شحادة":1,"أحمد السمرة":1,"المأمون أبو شوشة":1,"حسين بشير":1,"حسن عزيز حسن":1,"إبراهيم محمد نجا":1,"أحمد شكري":1,"أحمد بالي":1,"إبراهيم حسين":1,"أحمد زين العابدين":1,"إلياس رزق":1,"إبراهيم الأخرس":1,"محمد خيري":1,"علي كوبان":1,"سمحة الخولي":1,"سكينة حسن":1,"مجدلا":1,"حكمت محسن":1,"سلامة الأغواني":1,"رينيه الديك":1,"دينوس إيليوبولوس":1,"رمسيس زخاري":1,"زين العابدين عبد الله":1,"دريني خشبة":1,"حمدي مرسي":1,"عبد الله الشرقاوي":1,"سعد محمد حسن":1,"غسان أسطفان":1,"عهد فنري":1,"كمال الزيني":1,"شالوم":1,"علي موسى":1,"سيد إبراهيم":1,"محمود حامد":1,"محمد سالم العجوز":1,"عبده الحامولي":1,"سيد درويش":1,"سلامة حجازي":1,"ألمظ":1,"ساكنة بك":1,"داود حسني":1,"كامل الخلعي":1,"علي محمود":1,"سيد الصفتي":1,"وديع صبرا":1,"إبراهيم القباني":1,"بمبة كشر":1,"شفيقة القبطية":1,"عمر وصفي":1,"جورج أبيض":1,"عبد الرحمن رشدي":1,"زكي مراد":1,"صالحة قاصين":1,"دوسي محمد":1,"عبد العزيز الجاهلي":1,"توحيدة":1,"عزيز عيد":1,"إستر شطاح":1,"منيرة المهدية":1,"سامي الشوا":1,"درويش الحريري":1,"مصطفى صادق الرافعي":1,"علي الكسار":1,"فوزي الجزايرلي":1,"محمد كمال المصري":1,"زكي إبراهيم":1,"نجيب الريحاني":1,"بشارة واكيم":1,"محمد يونس القاضي":1,"بارسيغ غاناتشيان":1,"عبد العزيز خليل":1,"محمد عبد القدوس":1,"سليمان نجيب":1,"ميخائيل نعيمة":1,"سرينا إبراهيم":1,"إستفان روستي":1,"محمد القصبجي":1,"بديعة مصابني":1,"منسي فهمي":1,"عبد المجيد شكري":1,"بيرم التونسي":1,"بديع خيري":1,"عزيز عثمان":1,"عبد الوارث عسر":1,"كميل شمبير":1,"محمد بيومي":1,"علياء المنذر":1,"حسن كامل":1,"زينب صدقي":1,"أمين عطا الله":1,"زكريا أحمد":1,"دولت أبيض":1,"عمر الزعني":1,"إبراهيم حشمت":1,"عبد الله شاهين":1,"حسين رياض":1,"عبد الفتاح القصري":1,"أحمد جلال":1,"عبد العزيز أحمد":1,"لطفية نظمي":1,"أم كلثوم":1,"يوسف وهبي":1,"محمد عبد الوهاب":1,"روز اليوسف":1,"حسن فايق":1,"مختار عثمان":1,"إدمون تويما":1,"فوزي منيب":1,"عبد السلام النابلسي":1,"عزيز صادق":1,"إبراهيم شفيق":1,"أحمد علام":1,"فؤاد الرشيدي":1,"محمد حسن الشجاعي":1,"فؤاد شفيق":1,"عبد الحميد زكي":1,"فؤاد فهيم":1,"جون جورج":1,"حياة صبري":1,"طه الفشني":1,"صوفي ديمتري":1,"يوسف صالح":1,"امتثال فوزي":1,"عزيزة بدر":1,"أجفان الأمير":1,"جراسيا قاصين":1,"محمد عبد المجيد":1,"نقولا المني":1,"فتوح نشاطي":1,"حسن مختار صقر":1,"أحمد الفقش":1,"عبده محرم":1,"سميرة كمال":1,"ماري منيب":1,"آسيا داغر":1,"توجو مزراحي":1,"زكية إبراهيم":1,"عبد الحليم القلعاوي":1,"سيد سليمان":1,"عباس فارس":1,"لطفي الحكيم":1,"فهمي أمان":1,"عبد الرحمن حمود":1,"زكي رستم":1,"حامد مرسي":1,"رياض القصبجي":1,"حسين عسر":1,"رتيبة رشدي":1,"أنور وجدي":1,"سراج منير":1,"إسماعيل أنزور":1,"رفيعة الشال":1,"عبد المنعم سعودي":1,"عبد العظيم عبد الحق":1,"فاطمة سري":1,"إحسان الجزايرلي":1,"أحمد البيه":1,"حسين عيسى":1,"رياض السنباطي":1,"حسن عزت":1,"فردوس حسن":1,"فردوس محمد":1,"نعمات المليجي":1,"نادرة أمين":1,"حسين المليجي":1,"سعاد أحمد":1,"صفا الجميل":1,"عبد المنعم إسماعيل":1,"بهيجة حافظ":1,"حكمت فهمي":1,"أنصاف رشدي":1,"عبد الغني السيد":1,"أندريه رايدر":1,"فاطمة رشدي":1,"عماد حمدي":1,"أمينة محمد":1,"محمد توفيق":1,"طاهر أبو فاشا":1,"رضا القاهرة":1,"محمد الديب":1,"فتحي الصافوري":1,"ألكسندر دارسي":1,"ماري عز الدين":1,"مدحت عاصم":1,"إيفا نيل":1,"ريكآردو فريدا":1,"محمد علي فتوح":1,"محمد شامل":1,"أحمد سالم":1,"دولت حلمي":1,"أبو السعود الإبياري":1,"آمال زايد":1,"إبراهيم عمارة":1,"علي عبد العال":1,"فؤاد الجزايرلي":1,"محمد عبد المطلب":1,"محمود المليجي":1,"إسكندر منسي":1,"علوية جميل":1,"أمينة نور الدين":1,"أمينة رزق":1,"إلهام حسين":1,"ويليام هانا":1,"بترو طنوس":1,"ابن الليل":1,"خليل المصري":1,"أحمد صبرة":1,"فرج النحاس":1,"عبده السروجي":1,"سعيد خليل":1,"شفيق نور الدين":1,"عباس كامل":1,"محمود السباع":1,"سهير رضا":1,"بهيجة المهدي":1,"سلامة إلياس":1,"عبد الباقي حسنين":1,"أسمهان":1,"آمال حسين":1,"حسن توفيق":1,"إسماعيل ياسين":1,"زينات صدقي":1,"إيلين دياتو":1,"سميرة خلوصي":1,"رجاء عبد الحميد":1,"فاخر فاخر":1,"رئيسة عفيفي":1,"محمود شكوكو":1,"فريد غصن":1,"محمد الكحلاوي":1,"عز الدين إسلام":1,"عباس البليدي":1,"عبد البديع العربي":1,"زوزو حمدي الحكيم":1,"فطين عبد الوهاب":1,"ميمي شكيب":1,"ماري كويني":1,"إبراهيم حمودة":1,"حسين بيكار":1,"عائشة عبد الرحمن":1,"عبد الرحيم الزرقاني":1,"فتحية محمود":1,"السيد زيادة":1,"عبد الخالق صالح":1,"عبد العليم خطاب":1,"سعيد أبو بكر":1,"نجاة علي":1,"جورج يوردانيدس":1,"محمد حمد ساتي":1,"أحمد محرم":1,"محمد جمال الدين الفندي":1,"محمد عبد الحليم عبد الله":1,"عبد المنعم تلحوق":1,"سيف الدين شوكت":1,"سيد مرعي":1,"ميشيل باخوم":1,"جلال قريطم":1,"كليا بدارو":1,"صباح السالم الصباح":1,"عبد الرحمن البزاز":1,"الحاج ولد فحفو":1,"إسكندر بدوي":1,"سلوى نصار":1,"رمسيس يونان":1,"عمر دردور":1,"جواني رياض نصير":1,"شارل حلو":1,"ألبير قصيري":1,"علي الوردي":1,"عبد الحميد جودة السحار":1,"جبور عبد النور":1,"عبد المنعم النمر":1,"عزت الطرابلسي":1,"محمد أبو الفتوح حساب":1,"ناصر بن عبد العزيز آل سعود":1,"هانز إيسيل":1,"ظافر القاسمي":1,"محمد جمال الهاشمي":1,"محمود ذو الفقار":1,"كريمة العدلية":1,"ثريا فخري":1,"حسن أتلة":1,"نجمة إبراهيم":1,"محمد صبيح":1,"زوزو ماضي":1,"محمود إسماعيل":1,"أحمد أباظة":1,"عبد العزيز محمود":1,"رجوات منصور":1,"محسن سرحان":1,"علي فراج":1,"أحمد أيوب":1,"فكتور أسعد نجار":1,"أمينة السعيد":1,"جلال الحنفي":1,"خديجة رياض":1,"عطية صقر":1,"نعيمة الأيوبي":1,"نديم الباجه جي":1,"هنري كوريل":1,"بوبكر بن يحيى":1,"وهبي الحريري":1,"نعيم دنكور":1,"عبد الله العلايلي":1,"مفيدة عبد الرحمن":1,"ألبير فهمي تادرس":1,"أحمد حسن البكر":1,"كامل مسعود":1,"أنطون مقدسي":1,"عزيز فهمي":1,"جورج حنين":1,"هنري بركات":1,"مصطفى كامل منصور":1,"حنا الفاخوري":1,"مصطفى أمين":1,"محمد محمد حبيب":1,"محمد صدقي محمود":1,"مأمون الكزبري":1,"أحمد بن عبد الله الدوغان":1,"نوري جعفر":1,"أمينة البارودي":1,"سامية فهمي":1,"محمد كامل حسن المحامي":1,"عبد الغني النجدي":1,"محمد شوقي":1,"السيد بدير":1,"صلاح أبو سيف":1,"تحية كاريوكا":1,"محمد الزيات":1,"مبارك الفاضل شداد":1,"السيد سابق":1,"جليلة رضا":1,"عبد البديع صقر":1,"عمر شندي":1,"كامل التلمساني":1,"لويس عوض":1,"عبد الوهاب حومد":1,"أحمد أبو إسماعيل":1,"ناهد رشاد":1,"رينيه حبشي":1,"روحية حسن القليني":1,"أحمد زويتن":1,"أحمد كفتارو":1,"محمد حسين الذهبي":1,"محمد فوزي أمين":1,"أندريه حكيم":1,"محمد النبوي المهندس":1,"مفيد النشاشيبي":1,"سعد بن عبد العزيز آل سعود":1,"محمود الكمشوشي":1,"فيليب تقلا":1,"سميحة سميح":1,"إلياس مؤدب":1,"ببا عز الدين":1,"محمد صادق":1,"جليل البنداري":1,"حلمي حليم":1,"فؤاد جعفر":1,"سامية رشدي":1,"زوزو لبيب":1,"محسن حسنين":1,"عقيلة راتب":1,"هند علام":1,"أحمد عبد القادر":1,"أحمد صدقي":1,"إبراهيم حجاج":1,"فؤاد الظاهري":1,"أحمد الحفناوي":1,"محمد أمين":1,"أنور حسونة":1,"يوسف صايغ":1,"علي المرهون":1,"عبد القادر القط":1,"محمد الطاهر آيت علجت":1,"محمد بن أحمد العقيلي":1,"جوزيف رايا":1,"حسن الساعاتي":1,"سعد مكاوي":1,"أحمد بن بلة":1,"عبد الرحمن عارف":1,"حسن جوليد أبتيدون":1,"محمد أحمد خلف الله":1,"حسن حسنين":1,"الهاشمي بكوش":1,"إبراهيم شكري":1,"تشارلز عيسوي":1,"زين الشرف بنت جميل":1,"سارة بنت عبدالعزيز آل سعود":1,"عبد المنعم القيسوني":1,"عبد المحسن مرتجي":1,"علي المطره جي":1,"عبد المنعم الفرطوسي":1,"سيدة حسن":1,"حسين صدقي":1,"كوكا":1,"محمود خليل الحصري":1,"فريد الأطرش":1,"علي المعاون":1,"يحيى شاهين":1,"محمد الصغير":1,"ماري باي باي":1,"عبد الحميد توفيق زكي":1,"أحمد مظهر":1,"برهان صادق":1,"لور دكاش":1,"محمد فوزي":1,"حورية محمد":1,"عدلي كاسب":1,"صفية حلمي":1,"حسين جنيد":1,"روحية خالد":1,"صلاح نظمي":1,"زوزو نبيل":1,"الشيخ إمام":1,"ليلى مراد":1,"كمال الشناوي":1,"مديحة يسري":1,"ليلى فوزي":1,"خضرة محمد خضر":1,"نبوية سعيد":1,"عبد العظيم كامل":1,"صبري مدلل":1,"عبد المنعم مدبولي":1,"مصطفى محمود":1,"وديع الصافي":1,"محمد رضا":1,"رمسيس نجيب":1,"عبد الغني قمر":1,"إحسان شريف":1,"إبراهيم الشامي":1,"أحمد لوكسر":1,"جلال حرب":1,"عايدة ستوكى":1,"حليم عبد المسيح الضبع":1,"أنور منسي":1,"محمد الجنيدي":1,"حسين إسماعيل":1,"علي إسماعيل":1,"فايق بهجت":1,"منير مراد":1,"عزت الجاهلي":1,"فاطمة علي":1,"كمال منصور":1,"محمود صبحي":1,"حافظ أمين":1,"محمود الزهيري":1,"كارم محمود":1,"محمد طه":1,"عبد الحفيظ التطاوي":1,"إبراهيم الحجار":1,"نظيم شعراوي":1,"كامل الرمالي":1,"شهرزاد":1,"شوشو عز الدين":1,"سهام رفقي":1,"محمد محسن":1,"مايكل أنسارا":1,"خيرية جركس":1,"محمد مرعي":1,"محمد سلمان":1,"سناء سميح":1,"محمد حسن النادي":1,"صلاح سرحان":1,"صلاح منصور":1,"شافية أحمد":1,"نعيمة وصفي":1,"توفيق الدقن":1,"عدوي غيث":1,"محمد الموجي":1,"نبيل الدسوقي":1,"أحلام":1,"رشوان مصطفى":1,"منى":1,"لولا صدقي":1,"إمام الصفطاوي":1,"محمود مرسي":1,"درية أحمد":1,"محمد السبع":1,"بديعة صادق":1,"ثريا حلمي":1,"عصمت عبد العليم":1,"محاسن مرسي":1,"رفيق شكري":1,"صلاح قصاص":1,"عاصي الرحباني":1,"عبد الرحمن الخطيب":1,"نزار قباني":1,"لطيفة الزيات":1,"شريف حتاتة":1,"أنجيل بطرس سمعان":1,"محمود السمرة":1,"كمال أمين":1,"عبد العظيم أنيس":1,"فتحي الديب":1,"عصمت سيف الدولة":1,"وديع فلسطين":1,"محمد حسنين هيكل":1,"شنودة الثالث":1,"نزيهة الدليمي":1,"أحمد عصمت عبد المجيد":1,"أحمد كمال باشا":1,"إبراهيم السامرائي":1,"الأميرة فايزة بنت فؤاد الأول":1,"عبد العزيز حجازي":1,"إسماعيل صبري عبد الله":1,"محمد كامل ليلة":1,"باسيليوس الرابع (مطران القدس)":1,"جوزيف حجار":1,"قحطان محمد الشعبي":1,"أبو تراب الظاهري":1,"محمد سعيد الطنطاوي":1,"مصطفى سعيد الخن":1,"إسماعيل صبري":1,"عبد الحي مشهور":1,"محمود محفوظ":1,"عبد العزيز بن عبد الله":1,"حسن طهبوب":1,"حسين منتصر":1,"عبد الرحمن حافظ إسماعيل":1,"حمزة عبد المولى":1,"فهد بن سعود بن عبد العزيز آل سعود":1,"مساعد بن عبد العزيز آل سعود":1,"فؤاد ذكري":1,"محمد علي الرشيدي":1,"فؤاد المهندس":1,"سامية جمال":1,"وداد حمدي":1,"عبد المنعم إبراهيم":1,"حمدي غيث":1,"سعد أردش":1,"علي رضا":1,"هاجر حمدي":1,"توفيق الباشا":1,"جمال عبد الرحيم":1,"حيرم الغمراوي":1,"علي جوهر":1,"آمال سالم":1,"نور الهدى":1,"كمال ياسين":1,"محمد علوان":1,"عبد العزيز أبو الليل":1,"فكرية محمد":1,"زوزو محمد":1,"أميرة أمير":1,"فايد محمد فايد":1,"سليمان جميل":1,"محمد أحمد المصري":1,"أحمد عداس":1,"سعد الدين بقدونس":1,"لمياء فغالي":1,"منصور الرحباني":1,"هدى سلطان":1,"أحمد خميس":1,"نور الدمرداش":1,"ناهد صبري":1,"نجوى سالم":1,"نيللي مظلوم":1,"بوب عزام":1,"محمود عزمي":1,"رجاء يوسف":1,"أمين الهنيدي":1,"إسماعيل الحبروك":1,"بليغ حبشي":1,"طوسون معتمد":1,"عبد المنعم عبد الرحمن":1,"صبري عبد العزيز":1,"أمين عنتر":1,"قسمت شيرين":1,"جلال توفيق":1,"سامية محسن":1,"تاجة زكي":1,"آن برانجر":1,"الطوخي توفيق":1,"عايدة هلال":1,"أحمد الجزيري":1,"كاميليا":1,"عز الدين ذو الفقار":1,"راقية إبراهيم":1,"فتحي قورة":1,"جمالات زايد":1,"رشدي أباظة":1,"صلاح ذو الفقار":1,"يوسف شاهين":1,"هند رستم":1,"فتحية شريف":1,"أحمد منيب":1,"عمر الحريري":1,"سيد عواد":1,"أحمد فؤاد حسن":1,"محمد الطوخي":1,"نبيل الألفي":1,"عادل المهيلمي":1,"سعد عبد الوهاب":1,"فتحية شاهين":1,"زمردة":1,"جميل راتب":1,"سعاد محمد":1,"آمال فهمي":1,"سعاد حسين":1,"جيانيس كريستو":1,"حبايب":1,"شاكر بريخان":1,"آمال العريس":1,"نهاوند":1,"حسن الإمام":1,"إسماعيل شبانة":1,"رجاء عبده":1,"حليم الرومي":1,"محمد أبو دراع":1,"نبوية مصطفى":1,"أحمد شفيق أبو عوف":1,"كليمنت هاراري":1,"فريد شوقي":1,"سيد النقشبندي":1,"ناهد سمير":1,"كامل أنور":1,"سيد عبد الله":1,"ليلى حلمي":1,"سميحة محمد":1,"فيفي يوسف":1,"بدرية رأفت":1,"نزار ميقاتي":1,"جوزف فاخوري":1,"أحمد بديعة":1,"سنية شوقي":1,"فؤاد حداد":1,"محسن الخياط":1,"كمال حسين":1,"سيد مكاوي":1,"عبد الفتاح راشد":1,"رأفت فهيم":1,"حسن عبد السلام (مخرج)":1,"عز الدين حسني":1,"نادية رفيق":1,"نصري شمس الدين":1,"أديب الطرابلسي":1,"أوديت كعدو":1,"صباح":1,"شكري سرحان":1,"عادل أدهم":1,"محمد رشدي":1,"عبد الله فرغلي":1,"سميحة توفيق":1,"نهاد قلعي":1,"نازك":1,"عايدة عثمان":1,"علي دياب":1,"جميل عز الدين":1,"محمد الحلو":1,"حسان اليماني":1,"أحمد شوقي":1,"أحمد الحداد":1,"مونا فؤاد":1,"سهير أيوب":1,"حسني عبد الجليل":1,"رشدي المهدي":1,"محمد يوسف":1,"سيد إسماعيل":1,"فاطمة سرحان":1,"نعيمة عاكف":1,"أزهار شريف":1,"ليلى حمدي":1,"زكي صالح":1,"ملك الجمل":1,"أنور إسماعيل":1,"بدرية السيد":1,"نادية السبع":1,"عزيزة حلمي":1,"علية عبد المنعم":1,"قدرية كامل":1,"أحمد مرسي":1,"بدر نوفل":1,"شفيق جلال":1,"محمد قنديل":1,"سامية صادق":1,"سمير عبد الله لاما":1,"عبد الرحمن حامد":1,"أحمد سامي":1,"أحمد شفيق كامل":1,"رايموند لفيفر":1,"متولي علوان":1,"مطاوع عويس":1,"رفعت جرانة":1,"عفاف شاكر":1,"كمال حسني":1,"زينات علوي":1,"علي الغندور":1,"عائشة حسن":1,"صلاح جاهين":1,"يولاند أسمر":1,"عواطف يوسف":1,"محمد سالم":1,"عبد الوهاب محمد":1,"عبد الله غيث":1,"عواطف رمضان":1,"نزار شرابي":1,"إبراهيم قدري":1,"مختار السيد":1,"حمدي يوسف":1,"سناء جميل":1,"صالح سليم":1,"أحمد توفيق":1,"سامي سرحان":1,"هيرمين":1,"عمران بحر":1,"هالة شوكت":1,"أحمد سامي عبد الله":1,"أحمد رمزي":1,"خيرية خيري":1,"فردوس المأمون":1,"محمود رضا":1,"عايدة عبد العزيز":1,"أنطوانيت نجيب":1,"رفيق السبيعي":1,"محمد نبيه":1,"سلوى محمود":1,"كيتي":1,"جواهر":1,"سيلفانا":1,"شفيق المغربي":1,"عادل خيري":1,"حسن عابدين":1,"بليغ حمدي":1,"فاتن حمامة":1,"شادية":1,"مريم فخر الدين":1,"ماجدة":1,"صلاح قابيل":1,"نعيمة الصغير":1,"عادل بدر الدين":1,"فايز حجاب":1,"أحمد غانم":1,"أحمد فؤاد":1,"الدكتور شديد":1,"أبو الفتوح عمارة":1,"زكي عبد المجيد":1,"شكري منصور":1,"محمد الدفراوي":1,"عبد المحسن سليم":1,"إبراهيم رجب":1,"كوثر رمزي":1,"عايدة كامل":1,"عواطف عبد الكريم":1,"يوسف شعبان":1,"عمر حجو":1,"إلهام أبو السعود":1,"رشيد علامة":1,"مارون أشقر":1,"وداد":1,"روميو لحود":1,"نجاح سلام":1,"نجيب سرور":1,"حورية حسن":1,"فايدة كامل":1,"صلاح أبو سالم":1,"نادية سيف النصر":1,"حسن حامد":1,"مها صبري":1,"عادل مأمون":1,"محمد عوض":1,"سامي عطايا":1,"لطفي عبد الحميد":1,"جمال شبل":1,"هانم محمد":1,"صلاح السقا":1,"إحسان القلعاوي":1,"حسن عبد الحميد":1,"جمال إسماعيل":1,"سناء مظهر":1,"شريفة ماهر":1,"محمد حمدي":1,"محمد ضياء الدين":1,"محمد العقاد":1,"أدهم الملا":1,"عمر الشريف":1,"سميحة أيوب":1,"منير أبو دبس":1,"ليلى سلطان":1,"سلوى حجازي":1,"نبيلة قنديل":1,"داليدا":1,"كرم مطاوع":1,"حلمي عبد الوهاب":1,"جمال رمسيس":1,"عصمت الحبروك":1,"أبو بكر عزت":1,"وسيلة حسين":1,"محمود فرج":1,"نصر سيف":1,"حسن مصطفى":1,"حمدي أحمد":1,"سيد الضوي":1,"مفيد فوزي":1,"شريفة فاضل":1,"مصطفى الخضري":1,"نعيم عيسى":1,"فهد بلان":1,"محمود جركس":1,"عبد الرحيم منصور":1,"ليلى صابونجي":1,"تريز دميان":1,"يونس شلبي":1,"فاتن أنور":1,"هناء عبد الفتاح":1,"نادر جلال":1,"سعيد طرابيك":1,"محمود ياسين":1,"أحمد خليل":1,"فهمي الخولي":1,"محمد الأدنداني":1,"مصطفى نصري":1,"يوسف حنا":1,"أمل سكر":1,"طلحت حمدي":1,"عصام عبه جي":1,"نجاح حفيظ":1,"أحمد منصور":1,"سعيد عبد السلام":1,"ثناء دبسي":1,"فدوى محسن":1,"مازن لطفي":1,"أنطوانيت ملوحي":1,"فؤاد شرف الدين":1,"ناهد شريف":1,"إبراهيم عبد الرازق":1,"كريمة الشريف":1,"أحمد مرعي":1,"أحلام شلبي":1,"عادل كامل":1,"سناء يونس":1,"سامية الإتربي":1,"محمد حمام":1,"ممتاز أباظة":1,"محمد أبو حشيش":1,"ممدوح زايد":1,"حمدي سالم":1,"نادية شمس الدين":1,"زيزي البدراوي":1,"فاروق الرشيدي":1,"حسن عفيفي":1,"أشرف عبد الغفور":1,"بخيت بيومي":1,"مصطفى فهمي":1,"محمد خير حلواني":1,"هالة حسني":1,"عبد الرحمن أبو القاسم":1,"علاء الدين كوكش":1,"أسامة الروماني":1,"ملحم بركات":1,"مروان محفوظ":1,"سمير شمص":1,"مخلص البحيري":1,"علية الجباس":1,"عثمان عبد المنعم":1,"فاروق يوسف":1,"ماجدة الخطيب":1,"أميمة سليم":1,"فاروق الدمرداش":1,"سيد زيان":1,"فيروز":1,"سهير فخري":1,"سناء شافع":1,"فايق عزب":1,"فتحية طنطاوي":1,"محمد عبد الحليم":1,"فاطمة مظهر":1,"فايزة واصف":1,"ماجدة صالح":1,"جميل برسوم":1,"صلاح السعدني":1,"هاني شنودة":1,"حسان يونس":1,"هند أبي اللمع":1,"زياد مكوك":1,"حسن خليل عبد الله":1,"مجدي وهبة":1,"ليلى جمال":1,"مديحة سالم":1,"محمد كامل":1,"محمد نجم":1,"مصطفى الشامي":1,"تغريد البشبيشي":1,"حسني شريف":1,"زياد مولوي":1,"هاني السعدي":1,"نهى الخطيب سعادة":1,"هند طاهر":1,};
function online(){var p=location.protocol;return p==='http:'||p==='https:'}
function assetVer(){if(!online())return '';var s=document.querySelector('script[src*="data/artists.js"]');var m=s&&s.getAttribute('src').match(/[?&]v=([^&]+)/);return m?m[1]:''}
function postOf(a){const P=window.D_POSTS||{};return P[a.n]||null}
function hasPost(a){var K=window.D_POSTS_KEYS||POSTS_KEYS;if(K)return !!K[a.n];return !!postOf(a)}
let postsLoading=false,postsQueue=[];
function ensurePosts(cb){
  if(window.D_POSTS){cb(null);return}
  postsQueue.push(cb);
  if(postsLoading)return;
  postsLoading=true;
  const s=document.createElement('script');const av=assetVer();s.src='data/posts.js'+(av?'?v='+av:'');s.async=true;
  s.onload=()=>{postsLoading=false;const q=postsQueue;postsQueue=[];q.forEach(f=>{try{f(null)}catch(e){}})};
  s.onerror=()=>{postsLoading=false;const q=postsQueue;postsQueue=[];q.forEach(f=>{try{f(new Error('load'))}catch(e){}})};
  document.head.appendChild(s);
}
function fallbackCopy(txt,done){const ta=document.createElement('textarea');ta.value=txt;ta.style.position='fixed';ta.style.opacity='0';document.body.appendChild(ta);ta.select();try{document.execCommand('copy');done()}catch(e){}ta.remove()}
function copyText(txt,btn){const done=()=>{const o=btn.textContent;btn.textContent='اتنسخ ✓';setTimeout(()=>btn.textContent=o,1600)};if(navigator.clipboard&&navigator.clipboard.writeText){navigator.clipboard.writeText(txt).then(done).catch(()=>fallbackCopy(txt,done))}else fallbackCopy(txt,done)}
function postText(a,p){
  const L=[p.h,''];
  (p.sec||[]).forEach(s=>{L.push(s.t);(s.p||[]).forEach(t=>L.push(t));L.push('')});
  if(p.end)L.push(p.end,'');
  L.push('المصادر:');
  (p.s||[]).forEach(s=>{L.push('• '+s.t);L.push(s.u)});
  return L.join('\n');
}
function openPost(a){
  const p=postOf(a);if(!p)return;
  const ov=el('div','post-overlay');ov.setAttribute('role','dialog');ov.setAttribute('aria-modal','true');ov.setAttribute('aria-label','بوست جاهز عن '+a.n);
  const box=el('div','post-box');
  const head=el('div','post-head');
  head.append(el('span','post-kicker','بوست جاهز · '+a.n));
  const x=el('button','post-close','✕');x.type='button';x.setAttribute('aria-label','إغلاق');
  head.append(x);box.append(head);
  box.append(el('p','post-hook',p.h));
  (p.sec||[]).forEach(s=>{
    box.append(el('h4','post-sec',s.t));
    (s.p||[]).forEach(t=>box.append(el('p','post-para',t)));
  });
  if(p.end)box.append(el('p','post-end',p.end));
  const cp=el('button','post-copy','انسخ البوست كامل');cp.type='button';
  cp.onclick=()=>copyText(postText(a,p),cp);
  box.append(cp);
  const src=el('div','post-src');
  src.append(el('b','','المصادر'));
  (p.s||[]).forEach(s=>{const li=el('a','post-src-link',s.t);li.href=s.u;li.target='_blank';li.rel='noopener noreferrer';src.append(li)});
  box.append(src);
  ov.append(box);document.body.append(ov);
  document.documentElement.style.overflow='hidden';
  const close=()=>{ov.remove();document.documentElement.style.overflow='';document.removeEventListener('keydown',esc)};
  const esc=e=>{if(e.key==='Escape')close()};
  document.addEventListener('keydown',esc);
  ov.addEventListener('click',e=>{if(e.target===ov)close()});
  x.onclick=close;
}
function readyPostBtn(a){
  if(!hasPost(a))return null;
  const b=el('button','post-btn','بوست جاهز');b.type='button';
  b.setAttribute('aria-label','بوست جاهز عن '+a.n);
  b.onclick=e=>{
    e.preventDefault();e.stopPropagation();
    if(window.D_POSTS){openPost(a);return}
    const label=b.textContent;b.disabled=true;b.textContent='بجهّز البوست…';
    ensurePosts(err=>{
      b.disabled=false;b.textContent=label;
      if(err||!postOf(a)){b.textContent='مش قادر أحمّل البوست';setTimeout(()=>{b.textContent=label},2200);return}
      openPost(a);
    });
  };
  return b;
}
function card(a){
  const node=el('article','artist');
  const top=el('div','card-top'),face=el('div','face');
  face.append(photoEl(a,'photo',66,88));
  if(a.ph&&a.pu){const cr=el('a','credit',a.pn+(a.pl?' · '+a.pl:''));cr.href=a.pu;cr.target='_blank';cr.rel='noopener noreferrer';cr.title='مصدر الصورة';face.append(cr)}
  top.append(face,el('span','country',a.c||''));
  node.append(top,el('h3','',a.n));
  const years=el('bdi','years',`${a.b||'؟'} – ${a.d||'؟'}`);years.dir='ltr';
  years.setAttribute('aria-label',`الميلاد: ${a.b||'غير معروف'}، الوفاة: ${a.d||'غير معروفة'}`);
  node.append(years);
  const parts=[];
  if(a.bm)parts.push('الميلاد: '+dm(a.bm,a.bd));
  if(a.dm)parts.push('الوفاة: '+dm(a.dm,a.dd));
  if(parts.length)node.append(el('p','daymonth',parts.join(' · ')));
  if(a.k)node.append(el('span','nickname',a.k));
  const tags=el('div','tags');
  tags.append(el('span','tag cat',BADGE[a.cat]||''));
  if(a.x&&a.cat!=='extra')tags.append(el('span','tag cat',BADGE.extra));
  a.jobs.forEach(j=>tags.append(el('span','tag',j)));
  node.append(tags);
  const pb=readyPostBtn(a);if(pb)node.append(pb);
  if(a.t)node.append(el('p','note',a.t));
  const link=el('a','wiki');
  try{const u=new URL(a.u);if(u.protocol==='https:'&&u.hostname==='ar.wikipedia.org'){
    link.href=u.href;link.target='_blank';link.rel='noopener noreferrer';
    link.setAttribute('aria-label',`قراءة سيرة ${a.n} في ويكيبيديا، يفتح في نافذة جديدة`);
    link.append(el('span','','قراءة السيرة في ويكيبيديا'),el('span','','↗'));
    node.append(link)}}catch{}
  return node;
}
function draw(){
  const frag=document.createDocumentFragment();
  if(!filtered.length){
    const empty=el('div','empty');
    empty.append(el('h3','','لا توجد أسماء مطابقة'),el('p','','جرّب اسماً أقصر أو وسّع نطاق السنوات أو غيّر الفئة.'));
    const b=el('button','load-more','إعادة ضبط البحث');b.onclick=reset;empty.append(b);frag.append(empty);
  } else filtered.slice(0,limit).forEach(a=>frag.append(card(a)));
  const gridEl=$('grid');while(gridEl.firstChild)gridEl.removeChild(gridEl.firstChild);gridEl.appendChild(frag);
  $('count').textContent=`${fmt(filtered.length)} نتيجة من أصل ${fmt(ALL.length)} اسم`;
  $('shown').textContent=filtered.length?`تُعرض ${fmt(Math.min(limit,filtered.length))} من ${fmt(filtered.length)} نتيجة`:'';
  $('more').hidden=limit>=filtered.length;
  $('clearSearch').hidden=!$('search').value;
}
function apply(){
  limit=24;
  const words=normalize($('search').value).split(/\s+/).filter(Boolean);
  const [bf,bt,df,dt]=rangeIds.map(id=>$(id).value);
  const bad=(bf&&bt&&+bf>+bt)||(df&&dt&&+df>+dt);
  $('rangeError').hidden=!bad;
  $('rangeError').textContent=bad?'سنة البداية يجب أن تكون قبل سنة النهاية أو مساوية لها.':'';
  const singer=$('singer').checked;
  filtered=bad?[]:ALL.filter(a=>(cat==='all'||(cat==='extra'?!!a.x:a.cat===cat))&&countryMatch(a)&&(!$('profession').value||a.jobs.includes($('profession').value))&&(!singer||a.s)&&rangeMatch(a.b,bf,bt)&&rangeMatch(a.d,df,dt)&&words.every(w=>a.key.includes(w)));
  const sort=$('sort').value,query=words.join(' ');
  const rank=a=>{const n=normalize(a.n);return !query?0:n===query?0:n.startsWith(query)?1:words.every(w=>n.includes(w))?2:3};
  filtered.sort((a,b)=>{const r=rank(a)-rank(b);if(r)return r;
    if(sort==='name')return collator.compare(a.n,b.n);
    if(!a.d)return 1;if(!b.d)return -1;
    return (sort==='death-asc'?a.d-b.d:b.d-a.d)||collator.compare(a.n,b.n)});
  draw();
}
function countryMatch(a){
  if(!country)return true;
  if(country==='__other__')return !TOP_COUNTRIES.includes(a.c);
  return a.c===country;
}
let TOP_COUNTRIES=[];
function reset(){
  $('search').value='';$('profession').value='';$('singer').checked=false;
  rangeIds.forEach(id=>$(id).value='');
  cat='all';country='';
  document.querySelectorAll('[data-cat]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.cat==='all')));
  document.querySelectorAll('[data-country]').forEach(b=>b.setAttribute('aria-pressed',String(!b.dataset.country)));
  syncSinger();apply();
}
let timer;
$('search').addEventListener('input',()=>{clearTimeout(timer);timer=setTimeout(apply,100)});
$('clearSearch').onclick=()=>{$('search').value='';apply();$('search').focus()};
function syncSinger(){
  const on=cat==='art';
  $('singer').disabled=!on;
  if(!on)$('singer').checked=false;
  const lab=$('singer').closest('label');
  if(lab)lab.style.opacity=on?'':'0.55';
}
document.querySelectorAll('[data-country]').forEach(b=>b.onclick=()=>{country=b.dataset.country;document.querySelectorAll('[data-country]').forEach(x=>x.setAttribute('aria-pressed',String(x===b)));apply()});
['profession','singer','sort'].forEach(id=>$(id).addEventListener('change',apply));
rangeIds.forEach(id=>$(id).addEventListener('input',apply));
$('reset').onclick=reset;
$('more').onclick=()=>{limit+=24;draw()};
const root=document.documentElement,tt=$('themeToggle'),tl=$('themeLabel'),mcolor=document.querySelector('meta[name=theme-color]');
function setTheme(t,persist){root.dataset.theme=t;const dark=t!=='light';tt.setAttribute('aria-pressed',String(!dark));tt.querySelector('span[aria-hidden]').textContent=dark?'☀':'☾';tl.textContent=dark?'نمط نهاري':'نمط ليلي';tt.setAttribute('aria-label',dark?'التبديل إلى النمط النهاري':'التبديل إلى النمط الليلي');mcolor.setAttribute('content',dark?'#0c2424':'#f7efdd');if(persist){try{localStorage.setItem('theme',t)}catch{}}}
let saved=null;try{saved=localStorage.getItem('theme')}catch{}
setTheme(saved||(window.matchMedia&&matchMedia('(prefers-color-scheme: light)').matches?'light':'dark'),false);
if(window.matchMedia){const mq=matchMedia('(prefers-color-scheme: light)');const on=mq.addEventListener?e=>{try{if(!localStorage.getItem('theme'))setTheme(e.matches?'light':'dark',false)}catch{}}:null;if(on)mq.addEventListener('change',on)}
tt.onclick=()=>setTheme(root.dataset.theme==='light'?'dark':'light',true);
/* ===== font style picker ===== */
const FONTS=[
 {id:'ruqaa',n:'الرقعة',d:'الافتراضي: عناوين رقعة وخط تجوال للنص',head:"'Aref Ruqaa',serif",body:'Tajawal,Arial,sans-serif'},
 {id:'amiri',n:'أميري',d:'نسخ كلاسيكي بحبر وورق',head:"'Amiri',serif",body:"'Amiri',serif"},
 {id:'cairo',n:'القاهرة',d:'هندسي حديث وواضح',head:"'Cairo',sans-serif",body:"'Cairo',sans-serif"},
 {id:'messiri',n:'المسيري',d:'معاصر أنيق بانحناءات ناعمة',head:"'El Messiri',sans-serif",body:"'El Messiri',sans-serif"},
 {id:'reem',n:'الكوفي',d:'عناوين كوفية هندسية ونص المرعي',head:"'Reem Kufi',sans-serif",body:"'Almarai',sans-serif"},
 {id:'tajawal',n:'تجوال',d:'بسيط نظيف للعناوين والنص',head:"'Tajawal',sans-serif",body:"'Tajawal',sans-serif"}
];
const FONT_SAMPLE='ذاكرة الأعلام العربية ١٩٦٦';
const fBtn=$('fontBtn'),fPanel=$('fontPanel'),fBack=$('fontBackdrop'),fList=$('fontList');
let fontCur='ruqaa';try{fontCur=localStorage.getItem('font')||root.dataset.font||'ruqaa'}catch{}
if(!FONTS.some(f=>f.id===fontCur))fontCur='ruqaa';
function setFont(id,persist){
  if(!FONTS.some(f=>f.id===id))id='ruqaa';
  fontCur=id;root.dataset.font=id;
  if(persist){try{localStorage.setItem('font',id)}catch{}}
  [...fList.children].forEach(b=>b.setAttribute('aria-checked',String(b.dataset.font===id)));
}
function renderFonts(){
  fList.replaceChildren(...FONTS.map(f=>{
    const b=el('button','font-opt');b.type='button';b.dataset.font=f.id;b.setAttribute('role','radio');
    b.setAttribute('aria-checked',String(f.id===fontCur));
    const nm=el('span','font-opt-name',f.n);nm.style.fontFamily=f.head;
    const ds=el('span','font-opt-desc',f.d);
    const sm=el('span','font-opt-sample',FONT_SAMPLE);sm.style.fontFamily=f.body;
    const ck=el('span','font-opt-check','✓');ck.setAttribute('aria-hidden','true');
    b.append(nm,ds,sm,ck);
    b.onclick=()=>setFont(f.id,true);
    return b;
  }));
}
function openFonts(){renderFonts();fPanel.hidden=false;fBack.hidden=false;fBtn.setAttribute('aria-expanded','true');const c=$('fontClose');if(c)c.focus()}
function closeFonts(){fPanel.hidden=true;fBack.hidden=true;fBtn.setAttribute('aria-expanded','false');fBtn.focus()}
fBtn.onclick=()=>{fPanel.hidden?openFonts():closeFonts()};
fBack.onclick=closeFonts;
$('fontClose').onclick=closeFonts;
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!fPanel.hidden){e.preventDefault();closeFonts()}});
setFont(fontCur,false);
document.addEventListener('keydown',e=>{if(e.key==='/'&&!['INPUT','SELECT','TEXTAREA'].includes(document.activeElement.tagName)){var pv=document.getElementById('peopleView');if(pv&&pv.hidden)return;e.preventDefault();$('search').focus()}});
/* suggestions */
const sg=$('suggest'),inp=$('search');let sgItems=[],sgActive=-1;
function closeSuggest(){sg.hidden=true;sgActive=-1;inp.setAttribute('aria-expanded','false');inp.removeAttribute('aria-activedescendant')}
function setActive(n){sgActive=n;[...sg.children].forEach((li,k)=>li.setAttribute('aria-selected',String(k===n)));if(n>=0&&sg.children[n]){inp.setAttribute('aria-activedescendant',sg.children[n].id);sg.children[n].scrollIntoView({block:'nearest'})}else inp.removeAttribute('aria-activedescendant')}
function suggest(){
  const words=normalize(inp.value).split(/\s+/).filter(Boolean);
  if(!words.length){closeSuggest();return}
  const q=words.join(' ');
  const sc=a=>{const n=normalize(a.n),nk=normalize(a.n+' '+a.k);return n===q?0:n.startsWith(q)?1:nk.split(/\s+/).some(w=>w.startsWith(words[0]))&&words.every(w=>nk.includes(w))?2:3};
  sgItems=ALL.filter(a=>{const nk=normalize(a.n+' '+a.k);return words.every(w=>nk.includes(w))})
    .map(a=>[sc(a),a]).sort((x,y)=>x[0]-y[0]||collator.compare(x[1].n,y[1].n)).slice(0,8).map(x=>x[1]);
  sg.replaceChildren();
  if(!sgItems.length)sg.append(el('li','sg-empty','لا توجد أسماء قريبة'));
  else sgItems.forEach((a,k)=>{
    const li=el('li','');li.id='sg'+k;li.setAttribute('role','option');li.setAttribute('aria-selected','false');
    const t=el('span','sg-txt');
    t.append(el('span','sg-name',a.n),el('span','sg-sub',(a.c?a.c+' · ':'')+(BADGE[a.cat]||'')+(a.k?' · '+a.k:'')));
    const y=el('bdi','sg-yrs',`${a.b||'؟'} – ${a.d||'؟'}`);y.dir='ltr';
    li.append(photoEl(a,'sg-ph',38,46),t,y);
    li.addEventListener('mousedown',e=>e.preventDefault());
    li.addEventListener('click',()=>focusArtist(a));
    sg.append(li);
  });
  sg.hidden=false;inp.setAttribute('aria-expanded','true');sgActive=-1;
}
inp.setAttribute('role','combobox');inp.setAttribute('aria-autocomplete','list');inp.setAttribute('aria-controls','suggest');inp.setAttribute('aria-expanded','false');
inp.addEventListener('input',suggest);
inp.addEventListener('focus',()=>{if(inp.value)suggest()});
inp.addEventListener('keydown',e=>{
  if(sg.hidden&&e.key==='ArrowDown'&&inp.value){suggest();e.preventDefault();return}
  if(sg.hidden)return;
  const n=sgItems.length;
  if(e.key==='ArrowDown'){e.preventDefault();if(n)setActive((sgActive+1)%n)}
  else if(e.key==='ArrowUp'){e.preventDefault();if(n)setActive((sgActive-1+n)%n)}
  else if(e.key==='Enter'){e.preventDefault();if(sgActive>=0&&sgItems[sgActive])focusArtist(sgItems[sgActive]);else runSearch()}
  else if(e.key==='Escape'){e.preventDefault();closeSuggest()}
});
inp.addEventListener('keydown',e=>{if(e.key==='Enter'&&!e.defaultPrevented){e.preventDefault();runSearch()}});
function runSearch(){clearTimeout(timer);apply();closeSuggest();$('results').scrollIntoView({behavior:'smooth',block:'start'})}
$('searchBtn').onclick=runSearch;
document.addEventListener('click',e=>{if(!e.target.closest('.searchbox'))closeSuggest()});
$('clearSearch').addEventListener('click',closeSuggest);
function focusArtist(a){
  limit=24;cat='all';country='';
  document.querySelectorAll('[data-cat]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.cat==='all')));
  document.querySelectorAll('[data-country]').forEach(b=>b.setAttribute('aria-pressed',String(!b.dataset.country)));
  $('profession').value='';$('singer').checked=false;rangeIds.forEach(id=>$(id).value='');
  syncSinger();
  $('search').value=a.n;apply();
  const pos=filtered.indexOf(a);
  if(pos>=limit){limit=pos+1;draw()}
  const node=$('grid').children[pos];
  closeSuggest();
  if(node){node.scrollIntoView({behavior:'smooth',block:'center'});node.classList.add('flash')}
}
/* today */
let todayKey='';const shownAll={born:false,died:false};
function todayList(ul,more,list,j,key){
  ul.replaceChildren();
  const cap=shownAll[key]?list.length:6;
  list.slice(0,cap).forEach(a=>{
    const li=el('li'),b=el('button','today-item');b.type='button';
    const t=el('span','sg-txt');
    t.append(el('span','sg-name',a.n),el('span','sg-sub',(a.c?a.c+' · ':'')+(a.jobs[0]||BADGE[a.cat]||'')));
    const yb=el('bdi','sg-yrs',String(j===0?a.b:a.d));yb.dir='ltr';
    b.append(photoEl(a,'sg-ph',38,46),t,yb);
    b.addEventListener('click',()=>focusArtist(a));
    li.append(b);ul.append(li);
  });
  more.replaceChildren();
  if(!list.length)ul.append(el('li','today-none','لا أحد في هذا اليوم ضمن من لهم تاريخ كامل موثّق.'));
  else if(list.length>6){const mb=el('button','today-more',shownAll[key]?'عرض أقل':`عرض الكل (${fmt(list.length)})`);mb.type='button';mb.onclick=()=>{shownAll[key]=!shownAll[key];renderToday(true)};more.append(mb)}
}
function renderToday(force){
  const now=new Date(),m=now.getMonth()+1,d=now.getDate(),k=m+'-'+d;
  if(!force&&k===todayKey)return;
  todayKey=k;
  const born=[],died=[];
  ALL.forEach(a=>{if(a.bm===m&&a.bd===d&&a.b)born.push(a);if(a.dm===m&&a.dd===d&&a.d)died.push(a)});
  born.sort((x,y)=>x.b-y.b);died.sort((x,y)=>x.d-y.d);
  $('todayDate').textContent='· '+mfmt.format(now);
  $('todaySub').textContent=`${fmt(born.length)} وُلدوا و${fmt(died.length)} رحلوا في ${mfmt.format(now)}. تتغير القائمة تلقائياً كل يوم.`;
  todayList($('todayBorn'),$('todayBornMore'),born,0,'born');
  todayList($('todayDied'),$('todayDiedMore'),died,1,'died');
  $('today').hidden=false;
  $('statToday').textContent=fmt(born.length+died.length);
}
/* build chips, profession list, stats */
(function init(){
  const cc=$('catChips');
  CATS.forEach(([v,label])=>{
    const n=v==='all'?ALL.length:v==='extra'?ALL.filter(a=>a.x).length:ALL.filter(a=>a.cat===v).length;
    const b=el('button','chip',`${label} (${fmt(n)})`);
    b.type='button';b.dataset.cat=v;b.setAttribute('aria-pressed',String(v==='all'));
    b.onclick=()=>{cat=v;document.querySelectorAll('[data-cat]').forEach(x=>x.setAttribute('aria-pressed',String(x===b)));syncSinger();apply()};
    cc.append(b);
  });
  const counts=new Map();
  ALL.forEach(a=>{if(a.c)counts.set(a.c,(counts.get(a.c)||0)+1)});
  const sorted=[...counts.entries()].sort((x,y)=>y[1]-x[1]);
  TOP_COUNTRIES=sorted.filter(([c,n])=>n>=15).map(([c])=>c);
  const others=sorted.filter(([c])=>!TOP_COUNTRIES.includes(c)).reduce((s,[,n])=>s+n,0);
  const cch=$('countryChips');
  const all=el('button','chip','كل البلدان');all.type='button';all.dataset.country='';all.setAttribute('aria-pressed','true');
  all.onclick=()=>{country='';document.querySelectorAll('[data-country]').forEach(x=>x.setAttribute('aria-pressed',String(x===all)));apply()};
  cch.append(all);
  TOP_COUNTRIES.forEach(c=>{
    const b=el('button','chip',`${c} (${fmt(counts.get(c))})`);
    b.type='button';b.dataset.country=c;b.setAttribute('aria-pressed','false');
    b.onclick=()=>{country=c;document.querySelectorAll('[data-country]').forEach(x=>x.setAttribute('aria-pressed',String(x===b)));apply()};
    cch.append(b);
  });
  if(others>0){
    const b=el('button','chip',`بلدان أخرى (${fmt(others)})`);
    b.type='button';b.dataset.country='__other__';b.setAttribute('aria-pressed','false');
    b.onclick=()=>{country='__other__';document.querySelectorAll('[data-country]').forEach(x=>x.setAttribute('aria-pressed',String(x===b)));apply()};
    cch.append(b);
  }
  const jc=new Map();
  ALL.forEach(a=>a.jobs.forEach(j=>jc.set(j,(jc.get(j)||0)+1)));
  [...jc.entries()].filter(([,n])=>n>=3).sort((x,y)=>y[1]-x[1]||collator.compare(x[0],y[0])).forEach(([j,n])=>{
    const o=document.createElement('option');o.value=j;o.textContent=`${j} (${fmt(n)})`;$('profession').append(o);
  });
  $('statTotal').textContent=fmt(ALL.length);
  $('statCats').textContent=fmt(CATS.length-1);
  syncSinger();
})();
renderToday();
setInterval(()=>renderToday(false),60000);
document.addEventListener('visibilitychange',()=>{if(!document.hidden)renderToday(false)});
apply();
