# Report hint template (English, Arabic, Turkish)

The model reads the hint, not the rows. Write it once in English and list the words your users type in each language, mapped to columns and values. Users may then ask in any of the three languages.

```
Each row is one <thing>. Users may write in English, Arabic or Turkish.
Words they use: <word> = <كلمة> = <kelime> (<COLUMN> = <value>); ...
<ordered list>: "high" means <values>. "Cheap" means <COLUMN> under <n>.
Do not answer questions about why numbers changed; only build report settings.
```

Example from a car rental fleet report:

```
Each row is one rental car of a car rental company. Users may write in English, Arabic or Turkish.
Words they use: car = سيارة = araba; electric = كهربائية = elektrikli (FUEL = Electric); hybrid = هجين = hibrit (FUEL = Hybrid);
petrol = بنزين = benzinli (FUEL = Petrol); daily price = السعر اليومي = günlük fiyat (DAILY_PRICE); active = نشطة = aktif (STATUS = Active);
booked = محجوزة = rezerve (BOOKED_DAYS is not null). Cheap means DAILY_PRICE under 150; premium means DAILY_PRICE over 180.
Do not answer questions about why numbers changed; only build report settings.
```

Column hints stay short and in English: what the column means and what an empty value means.
