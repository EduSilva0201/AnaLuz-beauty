export const zone = 'America/Sao_Paulo';
export const money = (value: number) => new Intl.NumberFormat('pt-BR', {style:'currency', currency:'BRL'}).format(value / 100);
export const day = (value = new Date()) => new Intl.DateTimeFormat('sv-SE', {timeZone:zone}).format(value);
export const time = (value: string) => new Intl.DateTimeFormat('pt-BR',{timeZone:zone,hour:'2-digit',minute:'2-digit'}).format(new Date(value));
export const dateTime = (value: string) => new Intl.DateTimeFormat('pt-BR',{timeZone:zone,dateStyle:'short',timeStyle:'short'}).format(new Date(value));
export const duration = (minutes: number) => minutes < 60 ? minutes + ' min' : Math.floor(minutes / 60) + 'h' + (minutes % 60 || '');
export const statuses: Record<string,string> = {pending:'Pendente',confirmed:'Confirmado',cancelled:'Cancelado',completed:'Concluído',absent:'Não compareceu'};
export const whatsapp = (phone: string, message: string) => 'https://wa.me/' + phone.replace(/\D/g,'') + '?text=' + encodeURIComponent(message);
export function bookingWhatsApp(kind: 'service'|'course', item?: string, starts?: string) {
  const subject = kind === 'course' ? 'um curso' : 'um atendimento';
  const enquiry = kind === 'course' ? 'Quais são as próximas datas e há vagas?' : 'Quais horários estão disponíveis?';
  return whatsapp('556182844105', `Olá, Ana Luiza! Gostaria de agendar ${subject}${item ? ' de '+item : ''}. ${starts ? 'Tenho interesse em '+dateTime(starts)+'. Você pode confirmar a disponibilidade?' : enquiry}`);
}
export type Variant = {id:number; name:string; price:number; minutes:number; min_minutes:number; maintenance?:boolean};
export type Service = {id:number; name:string; description:string; image:string; variants:Variant[]};
export type Course = {id:number; name:string; description:string; image:string; price:number; minutes:number; sessions:{id:number; starts:string; remaining:number; capacity:number}[]};
export type Settings = {address:string; city:string; uf:string; whatsapp:string};
