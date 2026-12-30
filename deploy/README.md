# Deploying SpringBites to AWS

```
Visitor --HTTPS--> CloudFront --HTTP--> EC2 server (Docker: Spring Boot + React, MySQL)
```

- **CloudFront** gives a free `https://….cloudfront.net` address and caches pictures and scripts.
- **EC2** is one `t4g.micro` server (1 GB; `t4g.small` with 2 GB is a choice in the template). Its firewall accepts web traffic only from CloudFront, and there is no SSH port.
- **Secrets** are generated on the server at first start.

## Cost per month in USD, from the AWS price list on 30 December 2026

| Item                                 | Mumbai (ap-south-1) | Sydney (ap-southeast-2) |
| ------------------------------------ | ------------------- | ----------------------- |
| t4g.micro server                     | 4.09                | 7.74                    |
| Public IPv4 address                  | 3.65                | 3.65                    |
| 20 GB disk                           | 1.82                | 1.92                    |
| CloudFront, in its free allowance    | 0                   | 0                       |
| **Total before tax**                 | **about 10**        | **about 13**            |

A `t4g.small` server adds about $4 in Mumbai or $8 in Sydney.

An account on the AWS free plan pays from its credits. When the plan ends, AWS closes the account unless it is upgraded to paid, so the site goes offline.

Some accounts are limited to one region. If Mumbai says "explicit deny in a service control policy", use the region your account allows.

## Steps

1. Merge the code to `main`, or note the branch name.
2. In the AWS console choose your region. Open **VPC > Managed prefix lists** and copy the ID of `com.amazonaws.global.cloudfront.origin-facing`.
3. Open **Billing > Budgets** and create a monthly budget with an email alert.
4. Open **CloudFormation > Create stack**, upload `deploy/aws.yaml`, name it `springbites`, paste the prefix list ID and create it.
5. When the first build has finished (up to an hour on a `t4g.micro`) open `WebsiteUrl` from the **Outputs** tab.
6. The admin password is in **Systems Manager > Parameter Store > /springbites/admin-password**.

## Update the site

Open **EC2 > springbites > Connect > Session Manager** and run:

```bash
cd /opt/springbites && sudo git pull && sudo docker compose up -d --build
```

Don't use "Update stack" for this: a newer Ubuntu image would replace the server and its database.

## Stop paying

Delete the `springbites` stack, then delete the `/springbites/admin-password` parameter. This removes the site and all its data.

## Limits of this setup

- The database is on the same server and has no backups. That is fine for a demo; a real shop would use Amazon RDS.
- Traffic between CloudFront and the server is not encrypted. A real shop would add its own domain and a certificate there.
