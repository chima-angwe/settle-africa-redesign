import {
  SendMoney,
  type SendMoneyProps,
} from "@/features/send-money";

export function SendMoneyPage(props: SendMoneyProps) {
  return <SendMoney {...props} />;
}
