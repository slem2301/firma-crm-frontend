import { IRole } from "./IRole";

export interface IUser {
    id: number;
    login: string;
    tag: string;
    roles: IRole[];
    createdAt: string;
    updatedAt: string;
}
