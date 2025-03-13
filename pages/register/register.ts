// register/register.ts

import { RegisterOpts } from "../../utils/routing"

Component({
  data: {
    redirectURL: '',
    genderIndex: 0,
    genders: ['未知', '男', '女', '其他'],
    birthDate: '1990-01-01',
    licImgURL: '',
    state: 'UNSUBMITTED' as 'UNSUBMITTED' | 'PENDING' | 'VERIFIED'
  },
  methods: {
    onLoad(opt: RegisterOpts) {
      if (opt.redirect) {
        this.setData({
          redirectURL: decodeURIComponent(opt.redirect)
        })
      }
    },
    onUploadLic() {
      wx.chooseMedia({
        success: res => {
          if (res.tempFiles.length > 0) {
            this.setData({
              licImgURL: res.tempFiles[0].tempFilePath
            })
            // TODO: upload image
            setTimeout(() => {
                this.setData({
                    licNo: '3252452345',
                    name: '张三',
                    genderIndex: 1,
                    birthDate: '1989-12-02'
                })
            })
          }
        }
      })
    },
    onGenderChange(e: any) {
      this.setData({
        genderIndex: e.detail.value,
      })
    },
    onBirthDateChange(e: any) {
      this.setData({
        birthDate: e.detail.value,
      })
    },
    onSubmit() {
      this.setData({
        state: 'PENDING',
      })
      setTimeout(() => {
        this.onLicVerified()
      }, 3000)

    },
    onResubmit() {
      this.setData({
        state: 'UNSUBMITTED',
        licImgURL: '',
      })
    },
    onLicVerified() {
      this.setData({
        state: 'VERIFIED'
      })
      if (this.data.redirectURL) {
        wx.redirectTo({
          url: this.data.redirectURL,
        })
      }
    },
  }
})
