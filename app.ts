import camelcaseKeys from "camelcase-keys"
import { coolcar } from "./service/proto_gen/trip_pb"
import { loginPromise } from "./utils/util"

// app.ts
App<IAppOption>({
  globalData: {
    userInfo: {
      /** 用户头像图片的 URL。URL 最后一个数值代表正方形头像大小（有 0、46、64、96、132 数值可选，0 代表 640x640 的正方形头像，46 表示 46x46 的正方形头像，剩余数值以此类推。默认132），用户没有头像时该项为空。若用户更换头像，原有头像 URL 将失效。 */
      avatarUrl: '',
      /** 用户所在城市 */
      city: '',
      /** 用户所在国家 */
      country: '',
      /** 用户性别
       *
       * 可选值：
       * - 0: 未知;
       * - 1: 男性;
       * - 2: 女性; */
      gender: 0,
      /** 显示 country，province，city 所用的语言
       *
       * 可选值：
       * - 'en': 英文;
       * - 'zh_CN': 简体中文;
       * - 'zh_TW': 繁体中文; */
      language: 'en',
      /** 用户昵称 */
      nickName: '',
      /** 用户所在省份 */
      province: ''
  }
  },
  onLaunch() {
    wx.request({
      url: 'http://localhost:8080/trip/123',
      method: 'GET',
      success: res => {
        const getTripRes = coolcar.GetTripResponse.fromObject(camelcaseKeys(res.data as object, {deep: true}))
        console.log(getTripRes)
        console.log('trip status is', coolcar.TripStatus[getTripRes.trip?.status!])
      },
      fail: console.error,
    })

    // 登录
    loginPromise().then(res => {
      console.log('wx.login', res.code)
    }).catch(err => {
      console.log('something is wrong', err)
    })
    // wx.login({
    //   success: res => {
    //     console.log('wx.login', res.code)
    //     // 发送 res.code 到后台换取 openId, sessionKey, unionId
    //   },
    // })
  },
})