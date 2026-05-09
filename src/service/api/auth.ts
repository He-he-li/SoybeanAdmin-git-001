import { request } from '../request';
import { transformBackendUserInfo } from '@/service/modules/module-userinfo';

/**
 * 登录
 *
 * @param userName 用户名
 * @param password 密码
 */
export function fetchLogin(userName: string, password: string) {
  return request<Api.Auth.LoginToken>({
    url: '/users/loginByUserName',
    method: 'post',
    data: {
      userName,
      password
    }
  });
}

/** 获取用户信息 */
/*export function fetchGetUserInfo() {
  return request<Api.Auth.UserInfo>({
    url: '/users/getMe'
  });
}*/

/** 获取用户信息 */
export function fetchGetUserInfo() {
  return request({
    url: '/users/getMe'
  }).then(response => {
    return {
      data: transformBackendUserInfo(response.data),
      error: response.error
    };
  });
}

/**
 * 刷新令牌
 *
 * @param refreshToken 刷新令牌
 */
export function fetchRefreshToken(refreshToken: string) {
  return request<Api.Auth.LoginToken>({
    url: '/auth/refresh',
    method: 'post',
    data: {
      refreshToken
    }
  });
}

/**
 * 返回自定义后端错误
 *
 * @param code 错误码
 * @param msg 错误消息
 */
export function fetchCustomBackendError(code: string, msg: string) {
  return request({ url: '/auth/error', params: { code, msg } });
}
