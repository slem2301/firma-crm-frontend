/* eslint-disable react-hooks/exhaustive-deps */
import { Flex, Spinner } from "@chakra-ui/react";
import React, {
    PropsWithChildren,
    useCallback,
    useEffect,
    useMemo,
    useState,
} from "react";
import { SUCCESS_GET } from "../../const/http-codes";
import { ROLES } from "../../hooks/useRoles";
import { IUser } from "../../models/IUser";
import userService from "../../services/user-service";
import Private from "../private/Private";
import SelectFilter from "./SelectFilter";
import { useSearchParamsState } from "../../hooks/useQueryParamsState";
import { deserializeFilter, serializeFilter } from "../../utils/filters";

type DealerFilterProps = {
    setIds: (ids: number[]) => void;
    clearTigger?: boolean;
};

type Item = { name: string; id: number };

const Wrapper = (props: PropsWithChildren<DealerFilterProps>) => {
    return (
        <Private roles={[ROLES.ADMIN]}>
            <DealerFilter {...props} />
        </Private>
    );
};

type FilterProps = {
    defaultValues: number[];
    items: Item[];
    setIds: (ids: number[]) => void;
    clearTigger?: boolean;
};

const Filter = (props: FilterProps) => {
    const { defaultValues, items, clearTigger, setIds } = props;

    const [ids, setStateIds] = useSearchParamsState<number[]>({
        name: "dealers",
        serialize: serializeFilter(items),
        deserialize: deserializeFilter(defaultValues),
    });

    useEffect(() => {
        setIds(ids);
    }, [ids]);

    return (
        <SelectFilter
            clearTrigger={clearTigger}
            filterName="Диллер"
            items={items}
            setFilter={setStateIds}
            defaultValues={ids}
        />
    );
};

const DealerFilter: React.FC<DealerFilterProps> = ({ setIds, clearTigger }) => {
    const [loading, setLoading] = useState(true);
    const [dealers, setDealers] = useState<IUser[]>([]);

    const items = useMemo(() => {
        return dealers.map((user) => ({
            name: `${user.tag} - ${user.login}`,
            id: user.id,
        }));
    }, [dealers]);

    const defaultIds = useMemo(() => {
        return items.map((item) => item.id);
    }, [items]);

    const fetchUsers = useCallback(async () => {
        setLoading(true);
        try {
            const response = await userService().getAll();

            if (response.status === SUCCESS_GET) {
                const users: IUser[] = response.data;
                const dealers = users.filter((user) =>
                    user.roles.find((role) => role.role === ROLES.DEALER)
                );
                setDealers(dealers);
            }
        } catch (e) {}
        setLoading(false);
    }, []);

    useEffect(() => {
        fetchUsers();
    }, [fetchUsers]);

    if (loading || !defaultIds.length)
        return (
            <Flex
                borderWidth={1}
                rounded={2}
                w={"100px"}
                h="32px"
                align="center"
                justify={"center"}
            >
                <Spinner h={"15px"} w={"15px"} />
            </Flex>
        );

    return (
        <Filter
            items={items}
            defaultValues={defaultIds}
            clearTigger={clearTigger}
            setIds={setIds}
        />
    );
};

export default Wrapper;
