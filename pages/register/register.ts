// register/register.ts

import { ProfileService } from "../../service/profile"
import { rental } from "../../service/proto_gen/rental/rental_pb"
import { Coolcar } from "../../service/request"
import { padString } from "../../utils/format"
import { RegisterOpts } from "../../utils/routing"

function formatDate(mills: number) {
  const dt = new Date(mills)
  const y = dt.getFullYear()
  const m = dt.getMonth() + 1
  const d = dt.getDate() + 1
  return `${padString(y)}-${padString(m)}-${padString(d)}`
}

Component({
  data: {
    redirectURL: '',
    licNo: '',
    name: '',
    genderIndex: 0,
    genders: ['未知', '男', '女'],
    birthDate: '1990-01-01',
    licImgURL: '',
    state: rental.v1.IdentityStatus[rental.v1.IdentityStatus.UNSUBMITTED],
    profileRefresher: 0,
  },
  methods: {
    renderProfile(p: rental.v1.IProfile) {
      this.renderIdentity(p.identity!)
      this.setData({
        state: rental.v1.IdentityStatus[p.identityStatus||0],
      })
    },
    renderIdentity(i?: rental.v1.IIdentity) {
      this.setData({
        licNo: i?.licNumber||'',
        name: i?.name||'',
        genderIndex: i?.gender||0,
        birthDate: formatDate(Number(i?.birthDateMillis||0)),
      })
    },
    onLoad(opt: RegisterOpts) {
      if (opt.redirect) {
        this.setData({
          redirectURL: decodeURIComponent(opt.redirect)
        })
      }
      ProfileService.getProfile().then(p => this.renderProfile(p))
      ProfileService.getProfilePhoto().then(p => {
        this.setData({
          licImgURL: p.url||'',
        })
      })
    },
    onUnload() {
      this.clearProfileRefresher()
    },
    onUploadLic() {
      wx.chooseMedia({
        success: async res => {
          if (res.tempFiles.length === 0) {
            return
          }
          this.setData({
            licImgURL: res.tempFiles[0].tempFilePath
          })
          const photoRes = await ProfileService.createProfilePhoto()
          if (!photoRes.uploadUrl) {
            return
          }
          await Coolcar.uploadfile({
            localPath: res.tempFiles[0].tempFilePath,
            url: photoRes.uploadUrl,
          })
          const identity = await ProfileService.completeProfilePhoto()
          this.renderIdentity(identity)
        }
      })
    },
    onGenderChange(e: any) {
      this.setData({
        genderIndex: parseInt(e.detail.value),
      })
    },
    onBirthDateChange(e: any) {
      this.setData({
        birthDate: e.detail.value,
      })
    },
    onSubmit() {
      ProfileService.submitProfile({
        licNumber: this.data.licNo,
        name: this.data.name,
        gender: this.data.genderIndex,
        birthDateMillis: Date.parse(this.data.birthDate),
      }).then(p => {
        this.renderProfile(p)
        this.scheduleProfileRefresher()
      })
    },
    scheduleProfileRefresher() {
      const profileRefresher = setInterval(() => {
        ProfileService.getProfile().then(p => {
          console.log('p', p)
          this.renderProfile(p)
          if (p.identityStatus !== rental.v1.IdentityStatus.PENDING) {
            this.clearProfileRefresher()
          }
          if (p.identityStatus === rental.v1.IdentityStatus.VERIFIED) {
            console.log('p.identityStatus', p.identityStatus);
            this.onLicVerified()
          }
        })
      }, 5000)
      this.setData({
        profileRefresher,
      })
    },
    clearProfileRefresher() {
      if (this.data.profileRefresher) {
        clearInterval(this.data.profileRefresher)
        this.setData({
          profileRefresher: 0,
        })
      }
    },
    onResubmit() {
      ProfileService.clearProfile().then(p => this.renderProfile(p))
      ProfileService.clearProfilePhoto().then(() => {
        this.setData({
          licImgURL: '',
        })
      })
    },
    onLicVerified() {
      console.log('this.data.redirectURL', this.data.redirectURL)
      if (this.data.redirectURL) {
        wx.redirectTo({
          url: this.data.redirectURL,
        })
      }
    },
  }
})
