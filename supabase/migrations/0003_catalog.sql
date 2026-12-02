insert into services(id,name,description,image) values
(1,'Alongamento nos pés','Alongamento resistente, natural e elegante. Inclui cutilagem russa e decorações. Durabilidade de até 30 dias, com manutenção a cada 25 dias.','/catalog/pes.jpg'),
(2,'Alongamento Molde F1','Alongamento resistente, prático e moderno. Inclui cutilagem russa e decorações. Durabilidade de até 30 dias, com manutenção a cada 25 dias.','/catalog/molde-f1.jpg'),
(3,'Design de sobrancelhas','Design personalizado para realçar a beleza natural e valorizar a expressão do olhar.','/catalog/sobrancelhas.jpg'),
(4,'Banho de gel','Reforço que fortalece as unhas naturais e aumenta a durabilidade. Inclui cutilagem russa e decorações. Durabilidade de 25 a 30 dias.','/catalog/banho-gel.jpg'),
(5,'Blindagem','Proteção extra contra lascas e quebras. Inclui cutilagem russa e decorações. Durabilidade de 15 a 20 dias.','/catalog/blindagem.jpg'),
(6,'Manicure e pedicure','Acabamento intenso e brilhoso. Inclui cutilagem russa e decorações. Durabilidade de 7 a 10 dias.','/catalog/manicure-pedicure.jpg'),
(7,'Esmaltação em gel','Acabamento intenso que resiste a descascamento. Inclui cutilagem russa e decorações. Durabilidade de 15 a 20 dias.','/catalog/esmaltacao-gel.jpg');
insert into variants(id,service_id,name,price,minutes,min_minutes,maintenance) values
(1,1,'Aplicação',15000,180,180,false),
(2,1,'Manutenção',12000,180,180,true),
(3,2,'Aplicação',15000,180,180,false),
(4,2,'Manutenção',12000,180,180,true),
(5,3,'Com henna',5000,60,60,false),
(6,3,'Sem henna',4000,60,60,false),
(7,4,'Sessão',10000,150,150,false),
(8,5,'Sessão',10000,120,90,false),
(9,6,'Sessão',7000,120,90,false),
(10,7,'Sessão',6000,120,90,false);
select setval(pg_get_serial_sequence('services','id'),(select max(id) from services));
select setval(pg_get_serial_sequence('variants','id'),(select max(id) from variants));
update settings set gallery=array['/catalog/molde-f1.jpg','/catalog/blindagem.jpg','/catalog/manicure-pedicure.jpg'] where id=1;
