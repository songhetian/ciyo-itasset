import request from '@/utils/http'

export function reportException(data: any) {
  return request({
    url: '/itam/offering/report',
    method: 'post',
    data
  })
}
