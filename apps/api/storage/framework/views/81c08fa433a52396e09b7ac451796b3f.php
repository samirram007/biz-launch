<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="utf-8">
    <title>Application received</title>
</head>
<body style="font-family: system-ui, sans-serif; color: #1f2933; line-height: 1.5;">
    <p>Hi <?php echo e($application->name); ?>,</p>

    <p>Thanks for applying for <strong><?php echo e($job->title ?? 'the role'); ?></strong> at BizLaunch.</p>

    <p>
        Your reference is
        <strong><?php echo e($application->reference); ?></strong>.
        Keep it — you will need it if you contact us about this application.
    </p>

    <p>
        We review every application. Status emails are not sent yet, so please watch
        your inbox for a reply from the hiring team.
    </p>

    <p>BizLaunch</p>
</body>
</html><?php /**PATH /Users/primesysindia/priyanshuprimesys/PersonalFolder/projects/bizlaunch/biz-launch/apps/api/resources/views/careers/application-received.blade.php ENDPATH**/ ?>