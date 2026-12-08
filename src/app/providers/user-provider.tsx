import { UserStoreProvider } from "@entities/user";

type Props = {
  children: React.ReactNode;
};

export const UserProvider: React.FC<Props> = ({ children }) => {
  return <UserStoreProvider>{children}</UserStoreProvider>;
};
