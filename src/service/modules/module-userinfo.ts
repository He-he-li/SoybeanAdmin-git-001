//数据类型转换
/**
 * 用户信息数据类型转换模块
 * 用于将后端返回的用户数据转换为前端所需的格式
 */

/**
 * 后端用户信息数据类型定义
 */
export interface BackendUserInfo {
  createTime: string;
  email: string;
  id: number;
  phone: string;
  roleIds: number[] | null;
  roleIdsStr: string | null;
  roleNames: string[] | null;
  roleNamesStr: string | null;
  status: number;
  statusDesc: string | null;
  updateTime: string;
  username: string;
}

/**
 * 将后端用户信息转换为前端用户信息格式
 *
 * @param backendData 后端返回的用户信息数据
 * @returns 转换后的前端用户信息
 */
export function transformBackendUserInfo(backendData: BackendUserInfo): Api.Auth.UserInfo {
  return {
    userId: String(backendData.id), // 将 id 转换为字符串类型的 userId
    userName: backendData.username, // username 直接映射
    roles: backendData.roleNames || [], // roleNames 映射到 roles，空值时使用空数组
    buttons: [] // 后端未返回按钮权限数据，使用空数组
  };
}

/**
 * 将前端用户信息转换为后端格式（如需）
 *
 * @param frontendData 前端用户信息数据
 * @returns 转换后的后端格式数据
 */
export function transformFrontendUserInfo(frontendData: Api.Auth.UserInfo): Partial<BackendUserInfo> {
  return {
    username: frontendData.userName,
    status: 0
  };
}
