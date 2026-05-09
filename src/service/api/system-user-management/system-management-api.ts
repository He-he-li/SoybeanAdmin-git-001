import {
  PaginationData,
  UserItem,
  UserQueryParams,
  UserVO
} from "@/service/api/system-user-management/system-management-modules";
import { request } from '@/service/request';

/**
 * 获取用户列表 API
 */
export function fetchGetUserList(params: UserQueryParams) {
  return request<PaginationData<UserItem>>({
    url: '/users/list',
    method: 'get',
    params
  });
}

/**
 * 根据用户名获取用户信息
 */
export function fetchGetUserById(username: string) {
  return request<UserVO>({
    url: `/users/username/${username}`,
    method: 'get'
  });
}

/**
 * 根据用户名修改用户信息
 */
export function fetchUpdateUserById(username: string, data: Partial<UserVO>) {
  return request<UserVO>({
    url: `/users/username/${username}`,
    method: 'put',
    data
  });
}

/**
 * 根据用户名删除用户
 */
export function fetchDeleteUserById(username: string) {
  return request<UserVO>({
    url: `/users/username/${username}`,
    method: 'delete'
  });
}

/**
 * 新增用户
 */
export function fetchAddUser(data: {
  username: string;
  password: string;
  email: string;
  phone?: string;
  status?: number;
  roleIds?: number[];
}) {
  return request<UserVO>({
    url: '/users/register',
    method: 'post',
    data
  });
}









