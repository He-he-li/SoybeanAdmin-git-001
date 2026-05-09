/**
 * 用户管理模块 - 类型定义
 */

/** 用户信息接口定义 */
export interface UserItem {
  id: number;
  username: string;
  email: string;
  phone: string | null;
  status: 0 | 1;
  roleIds?: number[];
  roleNames: string[];
  createTime: string;
  updateTime: string;
}

/** 分页响应数据结构 */
export interface PaginationData<T> {
  current: number;
  pages: number;
  size: number;
  total: number;
  records: T[];
}

/** 请求参数定义 */
export interface UserQueryParams {
  current: number;
  size: number;
  username?: string;
  email?: string;
  phone?: string;
  status?: 0 | 1;
}

/**
 * 用户信息接口
 * 对应后端返回的 data 对象结构
 */
export interface UserVO {
  id: number | string;
  username: string;
  email: string;
  phone: string;
  status: number | null;
  createTime: string | null;
  updateTime: string | null;
}



